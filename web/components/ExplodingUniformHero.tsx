"use client";

import { PointerEvent, useEffect, useRef, useState } from "react";
import styles from "./ExplodingUniformHero.module.css";

export function ExplodingUniformHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const dragging = useRef(false);
  const rotateActiveRef = useRef(false);
  const [percent, setPercent] = useState(0);
  const [rotateActive, setRotateActive] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const apply = () => {
      rafId = 0;
      const element = sectionRef.current;
      if (!element) return;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight;
      const total = Math.max(rect.height - viewport, 1);
      const progress = Math.min(1, Math.max(0, -rect.top / total));
      const exploded = Math.min(1, Math.max(0, (progress - 0.16) / 0.66));
      element.style.setProperty("--explode", exploded.toFixed(3));
      const nextPercent = Math.round(exploded * 100);
      const nextRotate = exploded > 0.86;
      rotateActiveRef.current = nextRotate;
      setPercent((prev) => (prev === nextPercent ? prev : nextPercent));
      setRotateActive((prev) => (prev === nextRotate ? prev : nextRotate));
    };
    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  function setTurn(x: number, y: number) {
    const element = sectionRef.current;
    if (!element) return;
    element.style.setProperty("--turn-x", `${x.toFixed(2)}deg`);
    element.style.setProperty("--turn-y", `${y.toFixed(2)}deg`);
  }

  function updateRotation(clientX: number, clientY: number) {
    if (!rotateActiveRef.current) return;
    const stage = sectionRef.current?.querySelector(`.${styles.stage}`)?.getBoundingClientRect();
    if (!stage) return;
    const y = ((clientX - stage.left) / stage.width - 0.5) * 14;
    const x = ((clientY - stage.top) / stage.height - 0.5) * -18;
    setTurn(x, y);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!rotateActiveRef.current) return;
    dragging.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateRotation(event.clientX, event.clientY);
  }
  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (dragging.current) updateRotation(event.clientX, event.clientY);
  }
  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    dragging.current = false;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  }

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      aria-label="Uniform assembly animation"
      style={{ "--explode": "0", "--turn-x": "0deg", "--turn-y": "0deg" } as React.CSSProperties}
    >
      <div className={styles.sticky}>
        <div className={styles.copy}>
          <p>Uniform World / Motion study</p>
          <h2>Every layer.<br /><em>In motion.</em></h2>
          <span>{rotateActive ? "Drag the final arrangement to rotate" : "Scroll to reveal every uniform layer"}</span>
        </div>
        <div
          className={styles.stage}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={() => {
            if (!dragging.current) setTurn(0, 0);
          }}
        >
          <div className={styles.glow} />
          <div className={styles.frame}>
            <img className={styles.assembled} src="/images/uniform-world-assembled-v2.png" alt="School formal, tracksuit and doctor uniforms" />
            <img className={styles.exploded} src="/images/uniform-world-exploded-v2.png" alt="Exploded uniform pieces" />
          </div>
          <div className={styles.status}><span>{String(percent).padStart(2, "0")}</span><small>{rotateActive ? "ROTATE" : "EXPLODE"}</small></div>
          <div className={styles.caption}><span>School formal</span><span>Sports tracksuit</span><span>Healthcare</span></div>
        </div>
      </div>
    </section>
  );
}
