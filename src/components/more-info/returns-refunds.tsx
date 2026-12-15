import MoreInfo from "./more-info";

const nonReturnableGoods = [
  "Custom or personalized items made to your specifications.",
  "Perishable goods or items that deteriorate quickly or have expired.",
  "Goods that are unsealed after delivery and are unsuitable for return for health or hygiene reasons (e.g., personal care products).",
  "Items that, after delivery, have been inseparably mixed with other products by their nature.",
];

export default function ReturnsRefunds() {
  return (
    <MoreInfo title="Returns & Refunds Policy">
      <p>
        At LúUNA, we want to ensure you have a smooth shopping experience. If
        you’re not satisfied with your purchase, we are here to help. Please
        carefully read our policy to understand your rights regarding returns
        and refunds.
      </p>

      <h2>Right to Cancel</h2>
      <p>
        You have the right to cancel your order within 30 days without needing
        to provide a reason.
      </p>
      <p>
        The cancellation period ends 30 days from the day you or a designated
        third party (other than the carrier) take possession of the goods.
      </p>
      <p>
        To exercise this right, you must notify us with a clear statement of
        your decision.
      </p>
      <p>
        You can inform us of your decision to cancel via email at:{" "}
        <a href="mailto:return.store@luuna.in">return.store@luuna.in</a>
      </p>

      <h2>Refund Process</h2>
      <p>
        We will refund you within 30 days of receiving the returned goods. The
        refund will be processed using the same payment method you used for the
        purchase, and no additional fees will apply for the reimbursement.
      </p>

      <h2>Conditions for Returns</h2>
      <p>To qualify for a return, the following conditions must be met:</p>
      <ul>
        <li>The goods must have been purchased within the last 30 days.</li>
        <li>The goods must be returned in their original packaging.</li>
      </ul>

      <h2>Non-Returnable Goods</h2>
      <p>Certain items cannot be returned, including:</p>
      <ul>
        {nonReturnableGoods.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h2>Right to Refuse Returns</h2>
      <p>
        LúUNA reserves the right to refuse returns that do not meet the above
        conditions. The decision will be made at our sole discretion.
      </p>

      <h2>Returning Goods</h2>
      <p>
        You are responsible for covering the cost and assuming the risk of
        returning goods. Please return items to the following address:
      </p>
      <p>448/3, Brindhavan Avenue, T.H. Road, Tondiarpet, Chennai - 600 081.</p>
      <p>
        We recommend using an insured and trackable mail service, as LúUNA
        cannot be held responsible for goods that are damaged or lost in
        transit. We will only process refunds after receiving the goods or proof
        of receipt.
      </p>

      <h2>Gift Returns</h2>
      <p>
        If the goods were marked as a gift at the time of purchase and shipped
        directly to you, you will receive a gift credit equal to the value of
        the returned item. Once we receive the returned product, a gift
        certificate will be sent to you.
      </p>
      <p>
        If the goods were not marked as a gift, or the gift giver had the order
        shipped to themselves to give to you later, the refund will be processed
        to the original purchaser.
      </p>

      <h2>Contact Us</h2>
      <p>
        If you have any questions about our Returns &amp; Refunds Policy, feel
        free to contact us at:{" "}
        <a href="mailto:return.store@luuna.in">return.store@luuna.in</a>
      </p>
    </MoreInfo>
  );
}
