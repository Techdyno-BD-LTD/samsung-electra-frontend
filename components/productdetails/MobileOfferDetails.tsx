import Image from "next/image";
import InfoLink from "@/components/common/InfoLink";

type MobileOfferDetailsProps = {
  productData?: {
    warranty?: {
      text?: string;
      link_label?: string | null;
    };
    special_offers?: Array<{
      text?: string;
      image?: string | null;
    }>;
    special_offer_title?: string;
    shippingInfo?: string;
    emi_facility?: {
      text?: string;
      link_label?: string | null;
    };
    exchange?: {
      text?: string;
      link_label?: string | null;
    };
  };
  specialOfferTitle?: string;
  shippingInfo?: string;
  warrantyInfo?: string;
  emiFacilityInfo?: string;
  exchangeInfo?: string;
  warrantyHref?: string | null;
  warrantyLinkLabel?: string;
  emiHref?: string | null;
  emiLinkLabel?: string;
  exchangeHref?: string | null;
  exchangeLinkLabel?: string;
};

function renderTextAfterColonBold(text?: string) {
  if (!text) return text;

  const colonIndex = text.indexOf(":");

  if (colonIndex === -1) {
    return text;
  }

  const label = text.slice(0, colonIndex + 1);
  const value = text.slice(colonIndex + 1).trim();

  return (
    <>
      {`${label} `}
      <span className="font-semibold text-slate-900">{value}</span>
    </>
  );
}

export default function MobileOfferDetails({
  productData,
  specialOfferTitle = productData?.special_offer_title || "Special Offer",
  shippingInfo = productData?.shippingInfo || "Shipping information",
  warrantyInfo = productData?.warranty?.text ? `Warranty: ${productData.warranty.text}` : "Warranty information",
  emiFacilityInfo = productData?.emi_facility?.text || "EMI information",
  exchangeInfo = productData?.exchange?.text || "Exchange information",
  showroomTitle = "Book in showroom Get 5% Off",
  warrantyHref,
  warrantyLinkLabel = "View policy",
  emiHref,
  emiLinkLabel = "See EMI Details",
  exchangeHref = "/stores",
  exchangeLinkLabel = "Showrooms",
}: MobileOfferDetailsProps & { showroomTitle?: string }) {
  const offers = productData?.special_offers || [];

  return (
    <div className="space-y-3 lg:hidden">
      <p className="flex items-start gap-3 text-[12px] text-slate-700">
        <Image src="/images/warranty.svg" alt="Warranty" width={20} height={20} className="mt-0.5 h-4 w-4 object-contain" />
        <span>
          {renderTextAfterColonBold(warrantyInfo)}
          {warrantyHref && (
            <> <InfoLink href={warrantyHref} className="font-medium text-[#0C73DA] underline">{warrantyLinkLabel}</InfoLink></>
          )}
        </span>
      </p>

      {offers.length > 0 && (
        <>
          <button
            type="button"
            className="w-full rounded border border-[#9CB7D8] bg-[#EDF4FF] py-1.5 text-[14px] font-semibold leading-none text-[#0C73DA]"
          >
            {specialOfferTitle}
          </button>

          <div className="space-y-2 text-[13px] text-slate-800">
            {offers.map((offer, index) => (
              <div key={index} className="flex items-center justify-between border border-slate-200 px-3 py-2">
                <span className="flex items-center gap-2">
                  {offer.image && (
                    <Image src={offer.image} alt={offer.text || "Offer"} width={22} height={22} className="h-5 w-5 object-contain" />
                  )}
                  {offer.text}
                </span>
                <span className="text-xs text-slate-400">*{offer.text}</span>
              </div>
            ))}
          </div>
        </>
      )}

      <button
        type="button"
        className="w-full rounded border border-[#9CB7D8] bg-[#EDF4FF] py-2 text-[14px] font-semibold leading-none text-[#0C73DA]"
      >
        {showroomTitle}
      </button>

      <div className="space-y-3 border-b border-slate-200 pb-3 text-[12px] text-slate-700">
        <p className="flex items-start gap-3">
          <Image src="/images/shipping.svg" alt="Shipping time" width={20} height={20} className="mt-0.5 h-4 w-4 object-contain" />
          <span>{renderTextAfterColonBold(shippingInfo)}</span>
        </p>

        <p className="flex items-start gap-3">
          <Image src="/images/emi.svg" alt="EMI facility" width={20} height={20} className="mt-0.5 h-4 w-4 object-contain" />
          <span>
            {renderTextAfterColonBold(emiFacilityInfo)}
            {emiHref && (
              <> <InfoLink href={emiHref} className="font-medium text-[#0C73DA] underline">{emiLinkLabel}</InfoLink></>
            )}
          </span>
        </p>

        <p className="flex items-start gap-3">
          <Image src="/images/exchange.svg" alt="Exchange" width={20} height={20} className="mt-0.5 h-4 w-4 object-contain" />
          <span>
            {renderTextAfterColonBold(exchangeInfo)} <InfoLink href={exchangeHref || "/stores"} className="font-medium text-[#0C73DA] underline">{exchangeLinkLabel}</InfoLink>
          </span>
        </p>
      </div>
    </div>
  );
}
