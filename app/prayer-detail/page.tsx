import type { Metadata } from 'next';
import { PrayerDetailPage } from '@/screens/prayer-detail';

export const metadata: Metadata = { title: '기도제목 상세 | Ubique Prayer' };
export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string; from?: string }> }) {
  const { id = '1', from } = await searchParams;
  return <PrayerDetailPage prayerId={id} fromList={from === 'list'} />;
}
