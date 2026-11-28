import React from 'react';
import { Link } from 'react-router-dom';

export const Cite: React.FC<{ num: number }> = ({ num }) => (
  <Link
    to={`/sources#src-${num}`}
    title={`Jump to verified source [${num}]`}
    className="inline-block ml-0.5 px-1 py-0.2 rounded bg-topo-parchment border border-ink-border/40 text-[10px] font-mono font-bold text-primary hover:bg-primary hover:text-on-primary transition-colors align-super leading-none"
  >
    [{num}]
  </Link>
);
