import { ContentView } from '@/components/content-view';

export default function ContentPage() {
  return (
    <div className="p-6 h-full">
      <h1 className="text-2xl font-bold text-white/90 mb-6">Content Pipeline</h1>
      <ContentView />
    </div>
  );
}
