import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SEO, StructuredData } from "@/components/SEO";
import { BeehiivEmbed } from "@/components/BeehiivEmbed";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const BEEHIIV_EMBED_CODE = `<script async src="https://subscribe-forms.beehiiv.com/embed.js"></script><iframe src="https://subscribe-forms.beehiiv.com/24b6eebc-4b56-47ac-ba9d-99e93b877e8d" class="beehiiv-embed" data-test-id="beehiiv-embed" frameborder="0" scrolling="no" style="width: 100%; height: 553px; margin: 0; border-radius: 0px 0px 0px 0px !important; background-color: transparent; box-shadow: 0 0 #0000; max-width: 100%;"></iframe>`;

export default function Newsletter() {
  return (
    <>
      <SEO
        title="Subscribe to Newsletter"
        description="Get the best tech and AI stories delivered monthly to your inbox. Subscribe to Tech Intel Daily's curated newsletter."
        tags={["Newsletter", "Tech News", "AI", "Monthly Digest", "Email Subscription"]}
      />
      <StructuredData
        type="WebSite"
        data={{
          "@type": "WebPage",
          name: "Newsletter Subscription - Tech Intel Daily",
          description: "Subscribe to our monthly tech and AI newsletter",
          url: typeof window !== "undefined" ? window.location.href : "https://techinteldaily.com/newsletter"
        }}
      />

      <div className="min-h-screen bg-background">
        <Header />

        <main className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-12">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">
              Subscribe to Tech Intel Daily
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get the freshest tech and AI news delivered to your inbox every month. 
              Curated stories from 20+ trusted sources.
            </p>
          </div>

          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="text-2xl">Monthly Tech Digest</CardTitle>
              <CardDescription>
                Join thousands of tech enthusiasts staying up-to-date with the latest in AI, 
                machine learning, startups, and more.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BeehiivEmbed embedCode={BEEHIIV_EMBED_CODE} showPlaceholder={false} />
            </CardContent>
          </Card>

          <div className="mt-12 text-center text-sm text-muted-foreground">
            <p>No spam. Unsubscribe anytime. We respect your privacy.</p>
          </div>
        </main>

        <Footer onNewsletterSubmit={() => {}} />
      </div>
    </>
  );
}
