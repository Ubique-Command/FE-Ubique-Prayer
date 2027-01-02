"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button, TextInput, Textarea } from "@mantine/core";
import { createCommunityUnit, deleteAdminCell, getAdminErrorMessage, getCommunityUnits, importCommunityUnits, updateAdminCell, type AdminCommunityUnit } from "@/libs/apis/admin";
import { Icon } from "@/components/commons/Icon";
import styles from "./AdminScreen.module.css";

const typeNames: Record<string, string> = { NEWCOMER: "새가족", CELL: "셀", MINISTRY: "사역자", INTERCESSION: "중보기도", TEAM: "팀" };

function subscribeAdminSession(notify: () => void) {
  window.addEventListener("storage", notify);
  return () => window.removeEventListener("storage", notify);
}

export function AdminScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const ready = useSyncExternalStore(
    subscribeAdminSession,
    () => Boolean(window.sessionStorage.getItem("ubique_admin_token")),
    () => false,
  );
  const [filter, setFilter] = useState<"ALL" | "CELL" | "TEAM">("ALL");
  const [creating, setCreating] = useState(false);
  const [newUnitType, setNewUnitType] = useState<AdminCommunityUnit["unitType"]>("CELL");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const csvInput = useRef<HTMLInputElement>(null);
  const [editing, setEditing] = useState<AdminCommunityUnit | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!window.sessionStorage.getItem("ubique_admin_token")) router.replace("/");
  }, [router]);

  const unitsQuery = useQuery({ queryKey: ["admin", "community-units"], queryFn: getCommunityUnits, enabled: ready });
  const units = useMemo(() => (unitsQuery.data ?? []).filter(unit =>
    filter === "ALL" || (filter === "CELL" ? unit.unitType === "CELL" : unit.unitType === "TEAM")), [filter, unitsQuery.data]);
  const createMutation = useMutation({
    mutationFn: createCommunityUnit,
    onSuccess: async () => { setCreating(false); setError(""); setNotice("조직을 추가했어요."); await queryClient.invalidateQueries({ queryKey: ["admin", "community-units"] }); },
    onError: reason => setError(getAdminErrorMessage(reason)),
  });
  const importMutation = useMutation({
    mutationFn: importCommunityUnits,
    onSuccess: async created => { setCsvFile(null); if (csvInput.current) csvInput.current.value = ""; setError(""); setNotice(`${created.length}개 조직을 등록했어요.`); await queryClient.invalidateQueries({ queryKey: ["admin", "community-units"] }); },
    onError: reason => setError(getAdminErrorMessage(reason)),
  });
  const updateMutation = useMutation({
    mutationFn: updateAdminCell,
    onSuccess: async () => { setEditing(null); setError(""); setNotice("셀 정보를 저장했어요."); await queryClient.invalidateQueries({ queryKey: ["admin", "community-units"] }); },
    onError: reason => setError(getAdminErrorMessage(reason)),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAdminCell,
    onSuccess: async () => { setError(""); setNotice("셀을 비활성화했어요."); await queryClient.invalidateQueries({ queryKey: ["admin", "community-units"] }); },
    onError: reason => setError(getAdminErrorMessage(reason)),
  });

  function signOut() {
    window.sessionStorage.removeItem("ubique_admin_token");
    void queryClient.cancelQueries({ queryKey: ["admin"] });
    queryClient.removeQueries({ queryKey: ["admin"] });
    router.replace("/");
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const form = new FormData(event.currentTarget);
    updateMutation.mutate({ unitId: editing.unitId, name: String(form.get("name") ?? "").trim(), cellCategory: String(form.get("cellCategory")) as "S" | "A" | "B" | "C", description: String(form.get("description") ?? "").trim() || null });
  }

  function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const unitType = String(form.get("unitType")) as AdminCommunityUnit["unitType"];
    createMutation.mutate({
      unitType,
      name: String(form.get("name") ?? "").trim(),
      cellCategory: unitType === "CELL" ? String(form.get("cellCategory")) as "S" | "A" | "B" | "C" : null,
      description: String(form.get("description") ?? "").trim() || null,
    });
  }

  if (!ready) return <main className={styles.page}><p>관리자 로그인 상태를 확인하고 있어요.</p></main>;

  return <main className={styles.page}>
    <header className={styles.header}>
      <div><p className={styles.eyebrow}>유비크 기도 플랫폼</p><h1>관리자</h1><p className={styles.subtitle}>조직과 셀 정보를 관리해요.</p></div>
      <button className={styles.signOut} type="button" onClick={signOut}>로그아웃</button>
    </header>
    <section className={styles.panel} aria-labelledby="units-heading">
      <div className={styles.panelHeading}><div><h2 id="units-heading">커뮤니티 조직</h2><p>전체 {unitsQuery.data?.length ?? 0}개</p></div>
        <div className={styles.panelActions}><div className={styles.filters} aria-label="조직 필터"><button type="button" aria-pressed={filter === "ALL"} onClick={() => setFilter("ALL")}>전체</button><button type="button" aria-pressed={filter === "CELL"} onClick={() => setFilter("CELL")}>셀</button><button type="button" aria-pressed={filter === "TEAM"} onClick={() => setFilter("TEAM")}>팀</button></div><button className={styles.addButton} type="button" onClick={() => { setCreating(true); setError(""); setNotice(""); }}>조직 추가</button></div>
      </div>
      {notice && <p className={styles.notice} role="status">{notice}</p>}{error && <p className={styles.error} role="alert">{error}</p>}
      <div className={styles.uploadRow}><div><strong>CSV로 여러 조직 등록</strong><p>unitType, name, cellCategory, description 순서로 작성해주세요. CSV 등록은 전체 행이 유효할 때 반영돼요.</p></div><div className={styles.uploadControls}><a href="data:text/csv;charset=utf-8,%EF%BB%BFunitType%2Cname%2CcellCategory%2Cdescription%0ACELL%2C%EC%83%98%ED%94%8C%20%EC%85%80%2CS%2C%0ATEAM%2C%EC%83%98%ED%94%8C%20%ED%8C%80%2C%2C" download="community-units-template.csv">양식 받기</a><input ref={csvInput} type="file" accept=".csv,text/csv" aria-label="조직 CSV 파일 선택" onChange={event => setCsvFile(event.target.files?.[0] ?? null)} /><button className={styles.primaryButton} type="button" disabled={!csvFile || importMutation.isPending} onClick={() => csvFile && importMutation.mutate(csvFile)}>{importMutation.isPending ? "등록 중…" : "CSV 업로드"}</button></div></div>
      {unitsQuery.isLoading ? <p className={styles.empty}>조직 정보를 불러오고 있어요.</p> : unitsQuery.isError ? <div className={styles.empty}><p>{getAdminErrorMessage(unitsQuery.error)}</p><button type="button" onClick={() => void unitsQuery.refetch()}>다시 불러오기</button></div> : units.length === 0 ? <p className={styles.empty}>표시할 조직이 없어요.</p> :
        <ul className={styles.list}>{units.map(unit => <li className={styles.row} key={unit.unitId}>
          <div className={styles.unitInfo}><div className={styles.unitTitle}><strong>{unit.name}</strong><span className={styles.badge}>{typeNames[unit.unitType ?? ""] ?? unit.unitType ?? "조직"}</span><span className={`${styles.status} ${unit.status === "ACTIVE" ? styles.active : ""}`}>{unit.status === "ACTIVE" ? "활성" : "비활성"}</span></div>
            <p>ID {unit.unitId}{unit.cellCategory ? ` · ${unit.cellCategory} 셀` : ""}</p>{unit.description && <p>{unit.description}</p>}</div>
          {unit.unitType === "CELL" && unit.status === "ACTIVE" && <div className={styles.actions}><button type="button" onClick={() => { setEditing(unit); setError(""); setNotice(""); }}>수정</button><button type="button" className={styles.delete} disabled={deleteMutation.isPending} onClick={() => { if (window.confirm(`‘${unit.name}’을(를) 비활성화할까요? 기존 이력은 보존됩니다.`)) deleteMutation.mutate(unit.unitId); }}>삭제</button></div>}
        </li>)}</ul>}
    </section>
    {creating && <div className={styles.overlay} role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setCreating(false); }}><section className={styles.editor} role="dialog" aria-modal="true" aria-labelledby="create-title"><button className={styles.close} type="button" onClick={() => setCreating(false)} aria-label="닫기"><Icon name="close" /></button><h2 id="create-title">조직 추가</h2><form onSubmit={create}>
      <label className={styles.fieldLabel} htmlFor="new-unit-type">조직 유형</label><select id="new-unit-type" name="unitType" value={newUnitType} onChange={event => setNewUnitType(event.target.value as AdminCommunityUnit["unitType"])}><option value="CELL">셀</option><option value="TEAM">팀</option><option value="MINISTRY">사역자</option><option value="INTERCESSION">중보기도</option><option value="NEWCOMER">새가족 그룹</option></select>
      <TextInput label="조직 이름" name="name" required maxLength={100} />
      {newUnitType === "CELL" && <><label className={styles.fieldLabel} htmlFor="new-cell-category">셀 분류</label><select id="new-cell-category" name="cellCategory" defaultValue="S"><option value="S">S</option><option value="A">A</option><option value="B">B</option><option value="C">C</option></select></>}
      <Textarea label="설명" name="description" autosize minRows={3} maxRows={6} />
      <div className={styles.formActions}><Button type="button" variant="default" onClick={() => setCreating(false)}>취소</Button><Button className={styles.primaryButton} type="submit" loading={createMutation.isPending}>추가</Button></div>
    </form></section></div>}
    {editing && <div className={styles.overlay} role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setEditing(null); }}><section className={styles.editor} role="dialog" aria-modal="true" aria-labelledby="edit-title"><button className={styles.close} type="button" onClick={() => setEditing(null)} aria-label="닫기"><Icon name="close" /></button><h2 id="edit-title">셀 정보 수정</h2><form onSubmit={save}>
      <TextInput label="셀 이름" name="name" defaultValue={editing.name} required maxLength={100} />
      <label className={styles.fieldLabel} htmlFor="cell-category">셀 분류</label><select id="cell-category" name="cellCategory" defaultValue={editing.cellCategory ?? "S"}><option value="S">S</option><option value="A">A</option><option value="B">B</option><option value="C">C</option></select>
      <Textarea label="설명" name="description" defaultValue={editing.description ?? ""} autosize minRows={3} maxRows={6} />
      <div className={styles.formActions}><Button type="button" variant="default" onClick={() => setEditing(null)}>취소</Button><Button className={styles.primaryButton} type="submit" loading={updateMutation.isPending}>저장</Button></div>
    </form></section></div>}
  </main>;
}
