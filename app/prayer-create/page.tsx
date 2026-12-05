import type { Metadata } from 'next';
import { PrayerCreatePage } from '@/screens/prayer-create';

export const metadata: Metadata = { title: '기도제목 올리기 / 수정 | Ubique Prayer' };

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const { id } = await searchParams;
  return <PrayerCreatePage prayerId={id} />;
}
