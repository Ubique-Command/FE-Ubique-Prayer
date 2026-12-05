import { useFormContext, useWatch } from 'react-hook-form';
import type { PrayerCreateValues } from '@/types/prayerCreate';
import { getPrayerAudience, getPrayerEndDate, needsPrayerGroup, prayerTerms, prayerVisibilities } from '@/libs/utils/prayer-create';
import type { PrayerOptions } from '@/types/prayerApi';
import { visibilityCodes } from '@/libs/apis';
import styles from './PrayerCreate.module.css';

interface Props { createdAt?: string; options: PrayerOptions }
export function PrayerCreateFields({ createdAt, options }: Props) {
  const { register, control, setValue, formState: { errors } } = useFormContext<PrayerCreateValues>();
  const values = useWatch({ control }) as PrayerCreateValues;
  const toggleCategory = (category: string) => setValue('categories', values.categories.includes(category) ? values.categories.filter(item => item !== category) : [...values.categories, category], { shouldDirty: true, shouldValidate: true });

  return (
    <div className={styles.fields}>
      <div className={styles.field}>
        <label htmlFor="prayer-title">기도제목 <span>필수</span></label>
        <input id="prayer-title" placeholder="한 줄로 적어주세요" maxLength={40} required aria-invalid={Boolean(errors.title)} aria-describedby="title-counter title-error" {...register('title')} />
        <div id="title-counter" className={styles.counter}>{values.title.length}/40</div>
        {errors.title && <p id="title-error" className={styles.error}>{errors.title.message}</p>}
      </div>
      <div className={styles.field}>
        <label htmlFor="prayer-body">기도내용 <span>선택</span></label>
        <textarea id="prayer-body" placeholder="자세한 상황을 나눠주세요" maxLength={1000} rows={5} aria-describedby="body-counter" {...register('body')} />
        <div id="body-counter" className={styles.counter}>{values.body.length}/1000</div>
      </div>
      <fieldset className={styles.fieldset}>
        <legend>카테고리 <span>필수 · 여러 개 선택 가능</span></legend>
        <div className={styles.chips}>{options.categories.map(category => <button type="button" key={category} className={`${styles.chip} ${values.categories.includes(category) ? styles.selected : ''}`} aria-pressed={values.categories.includes(category)} onClick={() => toggleCategory(category)}>{category}</button>)}</div>
        {errors.categories && <p className={styles.error} role="alert">{errors.categories.message}</p>}
        {values.categories.includes('기타') && <div className={styles.other}>
          <label htmlFor="other-category">기타 카테고리 <span>필수</span></label>
          <input id="other-category" placeholder="카테고리를 직접 적어주세요" maxLength={40} required aria-invalid={Boolean(errors.otherCategory)} {...register('otherCategory')} />
          {errors.otherCategory && <p className={styles.error}>{errors.otherCategory.message}</p>}
        </div>}
      </fieldset>
      <fieldset className={styles.fieldset}>
        <legend>기도 기간</legend>
        <div className={styles.segments}>{prayerTerms.map(item => <label key={item.value} className={`${styles.segment} ${values.term === item.value ? styles.segmentSelected : ''}`}>
          <input type="radio" value={item.value} {...register('term')} />
          <strong>{item.label}</strong><span>{item.description}</span>
        </label>)}</div>
        <p className={styles.hint}>📅 {getPrayerEndDate(values.term, createdAt)}까지 기도 요청</p>
      </fieldset>
      <fieldset className={styles.fieldset}>
        <legend>공개 범위</legend>
        <div className={styles.visibilityList}>{prayerVisibilities.filter(item => options.visibilities.includes(visibilityCodes[item.value])).map(item => <label key={item.value} className={`${styles.visibility} ${values.visibility === item.value ? styles.selected : ''}`}>
          <input type="radio" value={item.value} disabled={item.value === 'intercession' && !options.intercessionAvailable} {...register('visibility')} />
          <span className={styles.icon} aria-hidden="true">{item.icon}</span><span><strong>{item.label}</strong><span className={styles.visibilityDescription}>{item.description}</span></span>
        </label>)}</div>
      </fieldset>
      {needsPrayerGroup(values.visibility) && <fieldset className={styles.fieldset}>
        <legend>올릴 그룹</legend>
        <div className={styles.chips}>{options.groups.map(group => <label key={group.id} className={`${styles.chip} ${values.group === String(group.id) ? styles.selected : ''}`}><input type="radio" value={String(group.id)} {...register('group')} />{group.name}</label>)}</div>
      </fieldset>}
      {!options.intercessionAvailable && <p className={styles.hint}>중보기도 요청은 현재 준비 중이에요.</p>}
      {errors.group && <p className={styles.error} role="alert">{errors.group.message}</p>}
      <div className={styles.audience} aria-live="polite"><strong>👀 누가 볼 수 있나요</strong><p>{getPrayerAudience(values, options.groups.find(group => String(group.id) === values.group)?.name ?? '선택한 그룹')}</p></div>
    </div>
  );
}
