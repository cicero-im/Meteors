import {
    AnimatedSpan,
    Terminal,
    TypingAnimation,
  } from "@/components/ui/terminal";
  
  export function TerminalHero() {
    return (
      <Terminal>
        <TypingAnimation>
          &gt; git clone git@github.com:sarbosarcar/meteors.git
        </TypingAnimation>
  
        <AnimatedSpan className="text-green-500">
          Cloning into 'meteors'...
        </AnimatedSpan>
  
        <AnimatedSpan className="text-muted-foreground">
          remote: Enumerating objects: 128, done.
        </AnimatedSpan>
  
        <AnimatedSpan className="text-muted-foreground">
          remote: Counting objects: 100% (128/128), done.
        </AnimatedSpan>
  
        <AnimatedSpan className="text-muted-foreground">
          remote: Compressing objects: 100% (78/78), done.
        </AnimatedSpan>
  
        <AnimatedSpan className="text-muted-foreground">
          remote: Total 128 (delta 34), reused 120 (delta 30), pack-reused 0
        </AnimatedSpan>
  
        <AnimatedSpan className="text-green-500">
          Receiving objects: 100% (128/128), 85.34 KiB | 1.2 MiB/s, done.
        </AnimatedSpan>
  
        <AnimatedSpan className="text-green-500">
          Resolving deltas: 100% (34/34), done.
        </AnimatedSpan>
  
        <TypingAnimation className="text-muted-foreground">
          &gt; cd meteors
        </TypingAnimation>
  
        <TypingAnimation className="text-muted-foreground">
          &gt; npm install
        </TypingAnimation>
      </Terminal>
    );
  }
  