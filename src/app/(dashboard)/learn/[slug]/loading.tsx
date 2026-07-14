import { Loader2 } from "lucide-react";

export default function UnitLoading() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-6 animate-pulse">
      <div className="mb-12">
        <div className="h-12 w-64 bg-muted rounded-xl mb-4" />
        <div className="h-6 w-96 bg-muted rounded-xl" />
      </div>

      <div className="space-y-4">
        {/* Skeleton Chapters */}
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center justify-between p-6 rounded-2xl border bg-card/50">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
                <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" />
              </div>
              <div className="space-y-2">
                <div className="h-6 w-32 bg-muted rounded-md" />
                <div className="h-4 w-24 bg-muted rounded-md" />
              </div>
            </div>
            <div className="h-10 w-24 bg-muted rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
