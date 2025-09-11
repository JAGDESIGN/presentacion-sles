"use client";

import { useEffect, useMemo, useState } from "react";

type TocItem = {
  id: string;
  title: string;
  level: 2 | 3;
  parentId?: string;
};

function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export default function ClientEnhancements() {
  const [toc, setToc] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    // Construir TOC desde el DOM existente
    const mainEl = document.querySelector("main");
    if (!mainEl) return;

    const items: TocItem[] = [];

    const sectionEls = Array.from(mainEl.querySelectorAll<HTMLElement>("section[id]"));
    sectionEls.forEach((section) => {
      const id = section.id;
      const h2 = section.querySelector<HTMLHeadingElement>("h2");
      const title = h2?.textContent?.trim() || id;
      if (title) items.push({ id, title, level: 2 });

      const h3s = Array.from(section.querySelectorAll<HTMLHeadingElement>("h3"));
      h3s.forEach((h3) => {
        if (!h3.id) {
          h3.id = `${id}-${slugify(h3.textContent || "subseccion")}`;
        }
        const t = h3.textContent?.trim();
        if (t && h3.id) items.push({ id: h3.id, title: t, level: 3, parentId: id });
      });
    });

    setToc(items);

    // Scrollspy con IntersectionObserver
    const observer = new IntersectionObserver(
      (entries) => {
        // Seleccionar el elemento más visible
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) {
          const id = visible.target.getAttribute("id");
          if (id) setActiveId(id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    const targets: Element[] = [
      ...Array.from(mainEl.querySelectorAll("section[id]")),
      ...Array.from(mainEl.querySelectorAll("h3[id]")),
    ];

    targets.forEach((t) => observer.observe(t));

    return () => observer.disconnect();
  }, []);

  // Sincronizar clase .active en el menú existente
  useEffect(() => {
    if (!activeId) return;
    const links = document.querySelectorAll<HTMLAnchorElement>(`nav a[href^="#"]`);
    links.forEach((a) => a.classList.remove("active"));

    // Activar el enlace de sección (h2) más cercano
    const navActive = document.querySelector<HTMLAnchorElement>(`nav a[href="#${activeId}"]`);
    if (navActive) navActive.classList.add("active");

    // Si el activo es un h3, marca su padre de sección en el nav
    if (!navActive && activeId.includes("-")) {
      const parent = activeId.split("-")[0];
      const parentLink = document.querySelector<HTMLAnchorElement>(`nav a[href="#${parent}"]`);
      if (parentLink) parentLink.classList.add("active");
    }
  }, [activeId]);

  const grouped = useMemo(() => {
    const groups: { id: string; title: string; children: TocItem[] }[] = [];
    toc.forEach((t) => {
      if (t.level === 2) {
        groups.push({ id: t.id, title: t.title, children: [] });
      } else if (t.level === 3 && t.parentId) {
        const parent = groups.find((g) => g.id === t.parentId);
        if (parent) parent.children.push(t);
      }
    });
    return groups;
  }, [toc]);

  if (!grouped.length) return null;

  return (
    <aside className="toc" aria-label="Tabla de contenidos">
      <div className="toc-title">Contenido</div>
      <nav>
        <ul>
          {grouped.map((g) => (
            <li key={g.id} className={activeId === g.id ? "active" : undefined}>
              <a href={`#${g.id}`}>{g.title}</a>
              {g.children.length > 0 && (
                <ul>
                  {g.children.map((c) => (
                    <li key={c.id} className={activeId === c.id ? "active" : undefined}>
                      <a href={`#${c.id}`}>{c.title}</a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}

