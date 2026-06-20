export default function handler(_request, response) {
  response.status(200).json({
    supabaseUrl: process.env.SUPABASE_URL || process.env.Supabase_url || "",
    supabasePublishableKey:
      process.env.SUPABASE_PUBLISHABLE_KEY ||
      process.env.Supabase_publish ||
      ""
  });
}
