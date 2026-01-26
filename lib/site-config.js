export const siteConfig = {
  // 1. Identity (Change this for each client)
  name: "Non Stop Grind",
  description: "The #1 Hip Hop Platform.",
  domain: "nonstopgrind.com",
  
  // 2. Feature Toggles (Turn features on/off per client)
  features: {
    interviews: true,    
    liveStream: true,    // Set false for a blogger
    music: true,         // Set false for a podcaster
    videos: true,
    events: true,
    blog: true,
    shop: true,
    podcast: true,
    trending: true,
    submissions: true,   // Set false if they don't accept music
  },

  // 3. Brand Colors (These map to CSS variables)
  theme: {
    primary: "#ff0000", // NSG Red
    background: "#0a0a0a",
    text: "#ffffff"
  }
};