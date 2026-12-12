import type { GetStaticPaths, GetStaticProps } from "next";
import { Seo } from "@/components/atoms";
import { AccountShell, OrderTrackingView } from "@/components/organisms";
import { ContentTemplate } from "@/components/templates";
import { isr } from "@/lib/isr";
import { NOINDEX } from "@/lib/seo/seo-meta";
import { loadSiteChrome, type SiteChrome } from "@/lib/site-chrome";

interface TrackingPageProps extends SiteChrome {
  orderNumber: string;
}

const ORDER_NUMBER = /^ORD-[A-Z0-9-]{4,40}$/;

export const getStaticPaths: GetStaticPaths = async () => ({ paths: [], fallback: "blocking" });

export const getStaticProps: GetStaticProps<TrackingPageProps> = async ({ params }) => {
  const orderNumber: string = String(params?.orderNumber ?? "");
  if (!ORDER_NUMBER.test(orderNumber)) return { notFound: true };
  return isr({ ...(await loadSiteChrome()), orderNumber });
};

export default function TrackingPage({ header, shop, orderNumber }: TrackingPageProps) {
  return (
    <>
      <Seo title="Track your order" robots={NOINDEX} />
      <ContentTemplate header={header} shop={shop} widthClass="max-w-[1120px]">
        <AccountShell current="/account/orders">
          <OrderTrackingView key={orderNumber} orderNumber={orderNumber} />
        </AccountShell>
      </ContentTemplate>
    </>
  );
}
