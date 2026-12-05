import Image from 'next/image';

export function LivingWorkspace({ poster }: { poster?: { src: string; alt: string; width: number; height: number } }) {
  return <figure className="workspace">{poster ? <Image src={poster.src} width={poster.width} height={poster.height} sizes="(max-width: 767px) 100vw, 600px" alt={poster.alt} /> : <div className="workspace-pending" role="img" aria-label="The Living Workspace visual is being prepared">The Living Workspace visual is being prepared.</div>}<figcaption>My little workspace. Code, think, coffee, repeat.</figcaption></figure>;
}
