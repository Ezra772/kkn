export interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

export interface SiteSummary {
    kkn_name: string;
    village_name: string;
    period: string;
}

export interface TeamMember {
    name: string;
    division: string;
    role: string;
    photo: string;
}

export interface SiteInfo {
    kkn_name: string;
    village_name: string;
    period: string;
    hero_description: string;
    work_programs_count: number;
    about_theme: string;
    about_vision: string;
    about_mission: string;
    about_village_profile: string;
    dpl_name: string;
    team_members: TeamMember[];
}

export interface Category {
    id: number;
    name: string;
    slug: string;
}

export type ActivityStatus = 'draft' | 'published';

export interface Activity {
    id: number;
    category_id: number;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    cover_url: string | null;
    event_date: string;
    status: ActivityStatus;
    created_at: string;
    updated_at: string;
    category: Category | null;
}

export interface GalleryItem {
    id: number;
    caption: string;
    image_url: string;
    album_name: string | null;
    taken_date: string | null;
    is_featured: boolean;
    created_at: string;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    page?: number;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number | null;
    to: number | null;
    links: PaginationLink[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

export interface SharedProps {
    name?: string;
    site?: SiteSummary;
    auth?: {
        user: User | null;
    };
    status?: string | null;
    [key: string]: unknown;
}

export function formatIndonesianDate(dateStr: string | null | undefined): string {
    if (!dateStr) return '';
    const parsed = new Date(`${dateStr}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return dateStr;
    return parsed.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}
