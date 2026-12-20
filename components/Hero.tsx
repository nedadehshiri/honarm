'use client';
import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function Hero({ image, alt }: { image: string; alt: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.archwrap', { yPercent: -14, scrollTrigger: st });
      gsap.to('.heroTxt', { yPercent: 22, opacity: 0.15, scrollTrigger: st });
    }, root);
    return () => ctx.revert();
  }, []);

  const glow = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  const magnet = (e: React.PointerEvent<HTMLElement>) => {
    const b = e.currentTarget, r = b.getBoundingClientRect();
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px,${(e.clientY - r.top - r.height / 2) * 0.28}px)`;
  };
  const reset = (e: React.PointerEvent<HTMLElement>) => (e.currentTarget.style.transform = '');

  return (
    <div className="hero" ref={(el) => { root.current = el; }} onPointerMove={glow}>
      <div className="heroTxt">
        <div className="tag">شمع‌های دست‌ساز · هر شمع، یک اثر</div>
        <h1><span className="rise">هنرم</span></h1>
        <p className="lead">جایی برای لمس هنر. شمع‌هایی که با دست و حوصله ساخته می‌شوند تا نوری گرم به لحظه‌های خاص شما بدهند.</p>
        <div className="cta">
          <Link className="btn" href="/shop" onPointerMove={magnet} onPointerLeave={reset}>دیدن شمع‌ها</Link>
          <Link className="btn ghost" href="/#story" onPointerMove={magnet} onPointerLeave={reset}>داستان هنرم</Link>
        </div>
      </div>
      <div className="archwrap">
        <div className="arch">
          <Image src={image} alt={alt} fill priority sizes="380px" style={{ objectFit: 'contain', padding: '12%', mixBlendMode: 'multiply' }} />
          <span className="badge">ویژه شب یلدا</span>
        </div>
      </div>
    </div>
  );
}
