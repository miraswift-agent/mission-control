import { CodePipeline } from '@/components/code-pipeline';

export default function CodePage() {
  return (
    <div className="p-6 h-full">
      <h1 className="text-2xl font-bold text-white/90 mb-6">Code Pipeline</h1>
      <CodePipeline />
    </div>
  );
}
