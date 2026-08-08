export type SocialRecipeSource = {
  id: string;
  platform: "TikTok" | "Instagram" | "YouTube" | "Facebook" | "X" | "Reddit" | "Pinterest";
  title: string;
  creator: string;
  url: string;
  kind: "recipe" | "discovery";
  rightsStatus: "link_only" | "permission_required";
};

export const socialRecipeSources: SocialRecipeSource[] = [
  {
    id: "tiktok-creami-feed",
    platform: "TikTok",
    title: "Ninja Creami recipes",
    creator: "TikTok creator feed",
    url: "https://www.tiktok.com/channel/ninja-creami-recipes",
    kind: "discovery",
    rightsStatus: "link_only"
  },
  {
    id: "facebook-skinnytaste-vanilla",
    platform: "Facebook",
    title: "High-protein vanilla Creami",
    creator: "Skinnytaste",
    url: "https://www.facebook.com/GinasSkinnytaste/posts/1232278904930396/",
    kind: "recipe",
    rightsStatus: "permission_required"
  },
  {
    id: "facebook-froyo",
    platform: "Facebook",
    title: "Three-ingredient frozen yogurt",
    creator: "Lifestyle of a Foodie",
    url: "https://www.facebook.com/Lifestyleofafoodieblog/videos/1761310467842932/",
    kind: "recipe",
    rightsStatus: "permission_required"
  },
  {
    id: "youtube-creami-search",
    platform: "YouTube",
    title: "High-protein Creami videos",
    creator: "YouTube creator search",
    url: "https://www.youtube.com/results?search_query=ninja+creami+recipe+high+protein",
    kind: "discovery",
    rightsStatus: "link_only"
  },
  {
    id: "instagram-creami-tag",
    platform: "Instagram",
    title: "Ninja Creami recipe posts",
    creator: "Instagram hashtag",
    url: "https://www.instagram.com/explore/tags/ninjacreamirecipe/",
    kind: "discovery",
    rightsStatus: "link_only"
  },
  {
    id: "x-creami-search",
    platform: "X",
    title: "Ninja Creami recipe posts",
    creator: "X search",
    url: "https://x.com/search?q=%22Ninja%20Creami%22%20recipe&src=typed_query",
    kind: "discovery",
    rightsStatus: "link_only"
  },
  {
    id: "reddit-creami-search",
    platform: "Reddit",
    title: "Community Creami recipes",
    creator: "Reddit search",
    url: "https://www.reddit.com/search/?q=ninja%20creami%20recipe",
    kind: "discovery",
    rightsStatus: "link_only"
  },
  {
    id: "pinterest-creami-search",
    platform: "Pinterest",
    title: "Creami recipe collections",
    creator: "Pinterest search",
    url: "https://www.pinterest.com/search/pins/?q=ninja%20creami%20recipes",
    kind: "discovery",
    rightsStatus: "link_only"
  }
];
