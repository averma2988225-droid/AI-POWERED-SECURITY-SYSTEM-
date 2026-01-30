import { Shield, ExternalLink } from 'lucide-react';

export function Header() {
  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-border/50 bg-card/30 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/50 flex items-center justify-center glow-primary">
              <Shield className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-safe rounded-full border-2 border-background" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold tracking-wider text-gradient">
              G-SAFE AI
            </h1>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
              G-LOC Prevention System
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden md:flex items-center gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            Vertex AI
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-safe" />
            Firebase RT
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-mild" />
            BigQuery
          </span>
        </div>
        
        <a
          href="https://cloud.google.com"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-muted/50 hover:bg-muted transition-colors text-xs text-muted-foreground"
        >
          <span>Google Cloud</span>
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </header>
  );
}
