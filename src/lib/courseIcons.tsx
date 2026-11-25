import {
  BookOpen, Languages, Award, GraduationCap, Globe, Star, FileBadge,
  Briefcase, Sparkles, Mic, Film, Headphones, Camera, Music, Video,
  Palette, PenTool, Radio, Tv, Users, Building2, Scale, Trophy,
  Plane, Heart, Brain, Code, Megaphone, Newspaper, Shield,
} from "lucide-react";

export const COURSE_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  BookOpen, Languages, Award, GraduationCap, Globe, Star, FileBadge,
  Briefcase, Sparkles, Mic, Film, Headphones, Camera, Music, Video,
  Palette, PenTool, Radio, Tv, Users, Building2, Scale, Trophy,
  Plane, Heart, Brain, Code, Megaphone, Newspaper, Shield,
};

export const COURSE_ICON_NAMES = Object.keys(COURSE_ICONS);

export function CourseIcon({ name, className, strokeWidth }: { name?: string | null; className?: string; strokeWidth?: number }) {
  const Ic = (name && COURSE_ICONS[name]) || BookOpen;
  return <Ic className={className} strokeWidth={strokeWidth} />;
}
