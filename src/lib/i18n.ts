import type { Locale } from "./site";

export const DICTIONARY: Record<
  Locale,
  {
    nav: {
      home: string;
      blog: string;
      projects: string;
      admin: string;
    };
    home: {
      writing: string;
      allPosts: string;
      projects: string;
      allProjects: string;
      emptyPosts: string;
      connect: string;
      writeNote: string;
    };
    blog: {
      title: string;
      subtitle: string;
      allTags: string;
      searchPlaceholder: string;
      postCount: (n: number) => string;
      noResults: string;
      readTime: (minutes: number) => string;
      backToBlog: string;
      previous: string;
      next: string;
      draft: string;
    };
    projects: {
      title: string;
      subtitle: string;
      architecture: string;
      highlights: string;
      techStack: string;
      repo: string;
      demo: string;
      readNotes: string;
      backToProjects: string;
      previous: string;
      next: string;
      projectCount: (n: number) => string;
      status: Record<"active" | "shipped" | "wip", string>;
    };
    admin: {
      title: string;
      subtitle: string;
      passwordLabel: string;
      passwordPlaceholder: string;
      loginButton: string;
      logoutButton: string;
      invalidPassword: string;
      newPost: string;
      editPost: string;
      postsList: string;
      fieldTitle: string;
      fieldSlug: string;
      fieldDate: string;
      fieldSummary: string;
      fieldTags: string;
      fieldTagsHint: string;
      fieldDraft: string;
      fieldContent: string;
      writeTab: string;
      previewTab: string;
      saveButton: string;
      savingButton: string;
      deleteButton: string;
      confirmDelete: string;
      savedSuccess: string;
      storageLocal: string;
      storageGitHub: string;
    };
    footer: {
      note: string;
    };
  }
> = {
  tr: {
    nav: {
      home: "Anasayfa",
      blog: "Yazılar",
      projects: "Projeler",
      admin: "Stüdyo",
    },
    home: {
      writing: "Son Yazılar",
      allPosts: "Tüm yazılar",
      projects: "Seçili Projeler",
      allProjects: "Tüm projeler",
      emptyPosts: "Henüz yayınlanmış bir yazı yok.",
      connect: "İletişim",
      writeNote: "Yeni not yaz",
    },
    blog: {
      title: "Yazılar",
      subtitle:
        "Teknik notlar, mimari kararlar ve arada bir kendimle konuştuğum kişisel düşünceler. Yeniden eskiye sıralı.",
      allTags: "Tümü",
      searchPlaceholder: "Yazılarda ara...",
      postCount: (n) => `${n} yazı`,
      noResults: "Aramanızla eşleşen bir yazı bulunamadı.",
      readTime: (minutes) => `${Math.max(1, minutes)} dk okuma`,
      backToBlog: "Tüm yazılara dön",
      previous: "Önceki yazı",
      next: "Sonraki yazı",
      draft: "Taslak",
    },
    projects: {
      title: "Projeler",
      subtitle:
        "Üzerinde çalıştığım ürünler, küçük geliştirici araçları ve mimari notlar.",
      architecture: "Mimari Notu",
      highlights: "Öne Çıkanlar",
      techStack: "Teknolojiler",
      repo: "Kod",
      demo: "İncele",
      readNotes: "Detay",
      backToProjects: "Projelere dön",
      previous: "Önceki proje",
      next: "Sonraki proje",
      projectCount: (n) => `${n} proje`,
      status: {
        active: "Aktif",
        shipped: "Yayında",
        wip: "Geliştiriliyor",
      },
    },
    admin: {
      title: "Yazı Stüdyosu",
      subtitle:
        "Kendin için yeni notlar yaz, taslaklarını düzenle ve tek tıkla yayınla.",
      passwordLabel: "Yönetici Parolası",
      passwordPlaceholder: "Parolanızı girin",
      loginButton: "Giriş Yap",
      logoutButton: "Çıkış",
      invalidPassword: "Parola hatalı.",
      newPost: "Yeni Yazı",
      editPost: "Yazıyı Düzenle",
      postsList: "Mevcut Yazılar",
      fieldTitle: "Başlık",
      fieldSlug: "Slug (URL)",
      fieldDate: "Tarih",
      fieldSummary: "Kısa Özet",
      fieldTags: "Etiketler",
      fieldTagsHint: "Virgülle ayırın (ör: not, yazılım, mimari)",
      fieldDraft: "Taslak olarak sakla (sitede gizli)",
      fieldContent: "İçerik (MDX / Markdown)",
      writeTab: "Yaz",
      previewTab: "Önizleme",
      saveButton: "Kaydet & Yayınla",
      savingButton: "Kaydediliyor...",
      deleteButton: "Sil",
      confirmDelete: "Bu yazıyı kalıcı olarak silmek istediğine emin misin?",
      savedSuccess: "Yazı başarıyla kaydedildi.",
      storageLocal: "Yerel dosya modu (content/posts)",
      storageGitHub: "Canlı GitHub API modu",
    },
    footer: {
      note: "Sade fikirler, özenli yazılım.",
    },
  },
  en: {
    nav: {
      home: "Home",
      blog: "Writing",
      projects: "Projects",
      admin: "Studio",
    },
    home: {
      writing: "Recent Writing",
      allPosts: "All writing",
      projects: "Selected Projects",
      allProjects: "All projects",
      emptyPosts: "No published posts yet.",
      connect: "Connect",
      writeNote: "Write a note",
    },
    blog: {
      title: "Writing",
      subtitle:
        "Technical notes, architectural trade-offs, and occasional personal reflections. Ordered newest first.",
      allTags: "All",
      searchPlaceholder: "Search posts...",
      postCount: (n) => `${n} ${n === 1 ? "post" : "posts"}`,
      noResults: "No posts matched your filter.",
      readTime: (minutes) => `${Math.max(1, minutes)} min read`,
      backToBlog: "Back to all writing",
      previous: "Previous",
      next: "Next",
      draft: "Draft",
    },
    projects: {
      title: "Projects",
      subtitle:
        "Products, small developer tools, and architecture notes I am building or maintaining.",
      architecture: "Architecture Note",
      highlights: "Highlights",
      techStack: "Tech Stack",
      repo: "Repo",
      demo: "Live",
      readNotes: "Read notes",
      backToProjects: "Back to Projects",
      previous: "Previous project",
      next: "Next project",
      projectCount: (n) => `${n} ${n === 1 ? "project" : "projects"}`,
      status: {
        active: "Active",
        shipped: "Shipped",
        wip: "In Progress",
      },
    },
    admin: {
      title: "Writing Studio",
      subtitle:
        "Write new notes for yourself, refine drafts, and publish straight from the browser.",
      passwordLabel: "Admin Password",
      passwordPlaceholder: "Enter your password",
      loginButton: "Sign In",
      logoutButton: "Sign Out",
      invalidPassword: "Invalid password.",
      newPost: "New Post",
      editPost: "Edit Post",
      postsList: "Existing Posts",
      fieldTitle: "Title",
      fieldSlug: "Slug (URL)",
      fieldDate: "Date",
      fieldSummary: "Summary",
      fieldTags: "Tags",
      fieldTagsHint: "Comma-separated (e.g. note, software, architecture)",
      fieldDraft: "Save as draft (hidden from site)",
      fieldContent: "Content (MDX / Markdown)",
      writeTab: "Write",
      previewTab: "Preview",
      saveButton: "Save & Publish",
      savingButton: "Saving...",
      deleteButton: "Delete",
      confirmDelete: "Are you sure you want to permanently delete this post?",
      savedSuccess: "Post saved successfully.",
      storageLocal: "Local filesystem mode (content/posts)",
      storageGitHub: "Live GitHub API mode",
    },
    footer: {
      note: "Quiet ideas, thoughtful software.",
    },
  },
};
