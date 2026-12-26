import MoreInfo from "@/components/more-info/more-info";

export const metadata = { title: "Replacement Policy" };
export default function Policy() {
  return (
    <MoreInfo title="Replacement Policy">
      <h2>Free replacements within 3 days</h2>
      <p>
        Report damaged, defective, incomplete or incorrect items within 72 hours
        of delivery. Open My Orders, view your delivered order and choose
        Request replacement for the affected item.
      </p>
      <h2>Show us the issue</h2>
      <p>
        Choose a reason and quantity. Include one to five clear photos. You can
        also add a short video. If you choose Other, describe the issue.
      </p>
      <h2>What happens next</h2>
      <p>
        We review your evidence and email you with our decision or a request for
        more information. Approved replacements ship free to your original
        address when stock is available. Track them in My Orders. If a
        replacement arrives damaged, please contact support.
      </p>
    </MoreInfo>
  );
}
