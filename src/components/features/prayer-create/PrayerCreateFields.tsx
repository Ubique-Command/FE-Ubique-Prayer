import { useFormContext, useWatch } from 'react-hook-form';
import type { PrayerCreateValues } from '@/types/prayerCreate';
import { getPrayerEndDate, prayerTerms, prayerVisibilities } from '@/libs/utils/prayer-create';
import type { PrayerOptions } from '@/types/prayerApi';
import { visibilityCodes } from '@/libs/apis';
import { PrayerFormIcon } from './PrayerFormIcon';
import styles from './PrayerCreate.module.css';

interface Props { createdAt?: string; options: PrayerOptions; section: 'content' | 'settings' }
export function PrayerCreateFields({ createdAt, options, section }: Props) {
  const { register, control, setValue, formState: { errors } } = useFormContext<PrayerCreateValues>();
  const values = useWatch({ control }) as PrayerCreateValues;
  const groupName = options.groups.find(group => String(group.id) === values.group)?.name ?? '선택한 그룹';
  const audience = values.visibility === 'private' ? '나만 볼 수 있어요. 사역자님도 볼 수 없어요.'
    : values.visibility === 'leaders' ? `${groupName} 리더·부리더와 담당 사역자님이 봅니다.`
    : values.visibility === 'cell' ? `${groupName}과 담당 사역자님이 함께 봅니다.`
    : '중보기도팀과 담당 사역자님이 봅니다. 셀·팀에는 보이지 않아요.';
  const toggleCategory = (category: string) => setValue('categories', values.categories.includes(category) ? values.categories.filter(item => item !== category) : [...values.categories, category], { shouldDirty: true, shouldValidate: true });

  return (
    <div className={section === 'content' ? styles.editorFields : styles.fields}>
      {section === 'content' && <>
      <div className={styles.field}>
        <label htmlFor="prayer-title">기도제목</label>
        <textarea className={styles.editorTitle} rows={2} onInput={event => { event.currentTarget.style.height = 'auto'; event.currentTarget.style.height = `${event.currentTarget.scrollHeight}px`; }} id="prayer-title" placeholder="한 줄로 적어주세요" maxLength={40} required aria-invalid={Boolean(errors.title)} aria-describedby="title-counter title-error" {...register('title')} />
        <div id="title-counter" className={styles.counter}>{values.title.length}/40</div>
        {errors.title && <p id="title-error" className={styles.error}>{errors.title.message}</p>}
      </div>
      <div className={styles.field}>
        <label htmlFor="prayer-body">나누고 싶은 이야기</label>
        <textarea id="prayer-body" placeholder="자세한 상황을 편하게 나눠주세요 (선택)" maxLength={1000} rows={5} aria-describedby="body-counter" {...register('body')} />
        <div id="body-counter" className={styles.counter}>{values.body.length}/1000</div>
      </div>
      </>}
      {section === 'settings' && <>
      <fieldset className={styles.fieldset}>
        <legend>주제 <span>여러 개 고를 수 있어요</span></legend>
        <div className={styles.chips}>{options.categories.map(category => <button type="button" key={category} className={`${styles.chip} ${values.categories.includes(category) ? styles.selected : ''}`} aria-pressed={values.categories.includes(category)} onClick={() => toggleCategory(category)}>{category}</button>)}</div>
        {errors.categories && <p className={styles.error} role="alert">{errors.categories.message}</p>}
        {values.categories.includes('기타') && <div className={styles.other}>
          <label htmlFor="other-category">기타 카테고리 <span className={styles.required}>필수</span></label>
          <input id="other-category" placeholder="어떤 주제인지 적어주세요" maxLength={40} required aria-invalid={Boolean(errors.otherCategory)} {...register('otherCategory')} />
          {errors.otherCategory && <p className={styles.error}>{errors.otherCategory.message}</p>}
        </div>}
      </fieldset>
      <fieldset className={styles.fieldset}>
        <legend>누구와 나눌까요</legend>
        <div className={styles.visibilityList}>{prayerVisibilities.filter(item => options.visibilities.includes(visibilityCodes[item.value])).map(item => <label key={item.value} className={`${styles.visibility} ${values.visibility === item.value ? styles.selected : ''}`}>
          <input type="radio" value={item.value} disabled={item.value === 'intercession' && !options.intercessionAvailable} {...register('visibility')} />
          <span className={styles.icon}><PrayerFormIcon name={item.value === 'private' ? 'lock' : item.value === 'leaders' ? 'leaders' : item.value === 'cell' ? 'people' : 'pray'} /></span>
          <span className={styles.visibilityText}><strong>{item.value === 'cell' ? (options.groups.find(group => String(group.id) === values.group)?.type === 'MINISTRY' ? '우리 팀' : '우리 셀') : item.value === 'leaders' ? '셀리더' : item.value === 'private' ? '나만' : '중보팀'}</strong><span className={styles.visibilityDescription}>{item.description}</span></span>
          <span className={styles.radioMark} aria-hidden="true">{values.visibility === item.value && <span />}</span>
        </label>)}</div>
      {!options.intercessionAvailable && <p className={styles.hint}>중보기도 요청은 현재 준비 중이에요.</p>}
      {errors.group && <p className={styles.error} role="alert">{errors.group.message}</p>}
      <div className={styles.audience} aria-live="polite"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6m0-11v2" /></svg><p>{audience}</p></div>
      </fieldset>
      <fieldset className={styles.fieldset}>
        <legend>기간 <span>{getPrayerEndDate(values.term, createdAt).replaceAll(' ' , '').replace(/\.$/, '')}까지</span></legend>
        <div className={styles.segments}>{prayerTerms.map(item => <label key={item.value} className={`${styles.segment} ${values.term === item.value ? styles.segmentSelected : ''}`}>
          <input type="radio" value={item.value} {...register('term')} />
          <strong>{item.value === 'short' ? '2달' : item.value === 'medium' ? '6달' : '1년'}</strong>
        </label>)}</div>
      </fieldset>
      </>}
    </div>
  );
}
