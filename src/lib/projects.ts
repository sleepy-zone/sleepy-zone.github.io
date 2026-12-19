import { parse } from 'yaml';
import projectsRaw from '../data/projects.yml?raw';
import starsJson from '../data/stars.json';
import type { ProjectStatus } from '../data/site';

export interface ProjectDownload {
  provider: 'uc' | 'xunlei' | 'baidu' | 'quark' | 'panbao';
  url: string;
  password?: string;
  /** 同一个项目有多份素材包时用来区分，例如「原图包」「单品图包」 */
  label?: string;
}

export interface Project {
  slug: string;
  name: string;
  displayName?: string;
  desc: string;
  freeDownload?: boolean;
  resourceNote?: string;
  downloads?: ProjectDownload[];
  downloadsTitle?: string;
  downloadsNote?: string;
  detail?: {
    intro?: string;
    highlights?: string[];
    useCases?: string[];
  };
  image?: string;
  imageAlt?: string;
  group: 'product' | 'library';
  status: ProjectStatus;
  stack: string[];
  site?: string;
  repo?: string;
  stars: number;
  featured: boolean;
  /** true 时从首页、项目页和详情路由中隐藏 */
  hidden?: boolean;
  order: number;
}

const parsed = parse(projectsRaw) as Project[];
const starOverrides = starsJson as Record<string, number>;

export const projects: Project[] = parsed
  .filter((project) => project.hidden !== true)
  .map((project) => ({
    ...project,
    stars: starOverrides[project.slug] ?? project.stars ?? 0,
  }))
  .sort((a, b) => a.order - b.order);

export const featuredProjects = projects.filter((project) => project.featured);

export function projectsByGroup(group: Project['group']) {
  return projects.filter((project) => project.group === group);
}

export function projectBySlug(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export function projectHref(project: Project) {
  return project.site || project.repo || '#';
}

export function projectDetailHref(project: Project) {
  return `/projects/${project.slug}/`;
}

export function formatStars(stars: number) {
  if (!stars) return '—';
  if (stars >= 1000) {
    const value = stars / 1000;
    return `${value >= 10 ? Math.round(value) : value.toFixed(1).replace(/\.0$/, '')}k`;
  }
  return String(stars);
}
