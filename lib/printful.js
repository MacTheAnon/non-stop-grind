/**
 * lib/printful.js
 * Handles interactions with the Printful API
 */
export async function createPrintfulOrder(shippingDetails, items) {
  const url = 'https://api.printful.com/orders';
  const apiKey = process.env.PRINTFUL_API_KEY;

  if (!apiKey) {
    console.error("❌ MISSING PRINTFUL_API_KEY");
    return null;
  }

  // 1. Format the recipient (Address)
  const recipient = {
    name: shippingDetails.name,
    address1: shippingDetails.address.line1,
    address2: shippingDetails.address.line2 || "",
    city: shippingDetails.address.city,
    state_code: shippingDetails.address.state,
    country_code: shippingDetails.address.country,
    zip: shippingDetails.address.postal_code,
  };

  // 2. Format the items (Sync Variant IDs)
  const printfulItems = items.map((item) => ({
    sync_variant_id: item.printfulVariantId, // The ID you saved in MongoDB/Stripe
    quantity: item.quantity,
  }));

  // 3. Send to Printful
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        recipient: recipient,
        items: printfulItems,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.error('❌ Printful Error:', JSON.stringify(data));
      throw new Error(data.result || 'Failed to create Printful order');
    }

    console.log('✅ Printful Order Created:', data.result.id);
    return data.result;

  } catch (error) {
    console.error('❌ Printful Exception:', error.message);
    return null;
  }
}