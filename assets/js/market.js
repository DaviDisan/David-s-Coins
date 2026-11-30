/* =========================================================
   Market data shown in each coin's detail panel.
   Every figure below was read from the cited page on the date given.
   Sources that refused automated access (PCGS, Greysheet, eBay) are noted, not guessed.
   ========================================================= */

const SILVER_SPOT = { price: 44.13, asOf: '2026-11-29', source: 'Kitco (bid, 10:51 p.m. ET)' };
const GOLD_SPOT   = { price: 3663.60, asOf: '2026-11-29', source: 'Kitco (bid, 10:51 p.m. ET)' };

const PRICING_NOTE = 'I price at or slightly below the average recent sold price, never from other sellers\' asking prices. Melt value is the floor: a silver coin is never worth less than its silver.';
const BLOCKED = 'PCGS Price Guide, Greysheet and eBay blocked automated access (HTTP 403) on Nov 29, 2026, so those rows are left out.';

// metal: 'XAG' | 'XAU' | null, oz: troy ounces of pure metal
// rows: [label, value in USD]
const MARKET = {
  img_8013: { grade: 'NGC MS66, mint error', metal: null, oz: 0,
    rows: [],
    source: 'No verified sold data for this error variety. ' + BLOCKED },
  img_8006: { grade: 'PCGS MS67', metal: null, oz: 0,
    rows: [['PriceCharting guide, MS67', 258.21]],
    source: 'PriceCharting, 1938-D Buffalo Nickel (based on completed sales), pulled Nov 29, 2026. ' + BLOCKED },
  img_8011: { grade: 'NGC Gem Proof', metal: 'XAG', oz: 1,
    rows: [['Auction realized, HiBid (Nov 9, 2024)', 250.00], ['Dealer retail, GovMint (out of stock)', 149.00]],
    source: 'HiBid lot 217058093 and GovMint item 352463, pulled Nov 29, 2026. ' + BLOCKED },
  img_7999: { grade: 'Raw, about uncirculated', metal: 'XAG', oz: 0.7734,
    rows: [['PriceCharting guide, AU 50-58', 329.95], ['PriceCharting guide, VF 20-35', 226.59], ['Recent AU sold avg (n=2)', 262.51]],
    source: 'PriceCharting, 1921 Peace Dollar; AU sales $275.00 (Nov 24) and $250.01 (Nov 27, 2026). Pulled Nov 29, 2026. ' + BLOCKED },
  img_8004: { grade: 'Raw', metal: 'XAG', oz: 0.7734,
    rows: [['PriceCharting guide, AU 50-58', 54.00], ['PriceCharting guide, ungraded', 51.00], ['Recent sold avg (n=5)', 62.39]],
    source: 'PriceCharting, 1888 Morgan Dollar; 5 sales Nov 28-29, 2026 ($67.69, $66.00, $49.26, $66.00, $63.00). Pulled Nov 29, 2026. ' + BLOCKED },
  img_7995: { grade: 'Raw', metal: 'XAG', oz: 0.7734,
    rows: [['PriceCharting guide, AU 50-58', 89.00], ['PriceCharting guide, ungraded', 56.55], ['Recent sold avg, mixed grades (n=5)', 54.60]],
    source: 'PriceCharting, 1902 Morgan Dollar; 5 sales Nov 27-30, 2026 ($64, $55, $42, $70, $42). Pulled Nov 29, 2026. ' + BLOCKED },
  img_7997: { grade: 'Raw', metal: 'XAG', oz: 0.7734,
    rows: [['PriceCharting guide, AU 50-58', 85.90], ['PriceCharting guide, ungraded', 80.97], ['Recent sold avg (n=5)', 84.69]],
    source: 'PriceCharting, 1903 Morgan Dollar; 5 sales Nov 27-30, 2026 ($113.69, $64.00, $71.01, $84.55, $90.21). Pulled Nov 29, 2026. ' + BLOCKED },
  img_8002: { grade: 'Raw', metal: 'XAG', oz: 0.7734,
    rows: [['PriceCharting guide, AU 50-58', 42.00], ['PriceCharting guide, ungraded', 48.81], ['Recent sold avg (n=5)', 42.80]],
    source: 'PriceCharting, 1921 Morgan Dollar; 5 sales Nov 29-30, 2026 ($44.00, $47.00, $41.00, $40.01, $42.00). Pulled Nov 29, 2026. ' + BLOCKED },
  img_7990: { grade: 'NGC PF70 Ultra Cameo', metal: 'XAG', oz: 1,
    rows: [['PriceCharting guide, PR70', 130.16], ['Recent PR70 sold avg (n=3)', 128.65]],
    source: 'PriceCharting, 2016 W 30th Anniversary Proof Silver Eagle; PR70 sales $99.00 (Nov 15), $146.95 (May 22), $140.00 (Feb 11, 2026). Pulled Nov 29, 2026. ' + BLOCKED },
  img_7988: { grade: 'NGC MS70', metal: 'XAG', oz: 1,
    rows: [],
    source: 'No verified sold data: PriceCharting lists no MS70 sales for the 2016-W Burnished Silver Eagle (checked Nov 29, 2026). ' + BLOCKED },
  img_7992: { grade: 'NGC PF70 Ultra Cameo', metal: 'XAG', oz: 1,
    rows: [['PriceCharting guide, PR70', 109.75], ['Recent PR70 sold avg (n=3)', 99.71]],
    source: 'PriceCharting, 2020 W Proof Silver Eagle; PR70 sales $99.00 (Nov 21), $82.13 (Sep 24), $118.00 (Jul 27, 2026). Pulled Nov 29, 2026. ' + BLOCKED },
  img_7976: { grade: 'ICG MS70', metal: 'XAG', oz: 1,
    rows: [['PriceCharting guide, MS70 (all graders)', 111.00], ['Recent ICG MS70 sold avg (n=2)', 79.50]],
    source: 'PriceCharting, 2020 P Emergency Silver Eagle; ICG MS70 sales $83.00 (Nov 10) and $76.00 (Sep 24, 2026). Pulled Nov 29, 2026. ' + BLOCKED },
  img_7970: { grade: 'ANACS SP70', metal: 'XAG', oz: 1,
    rows: [],
    source: 'No verified sold data: PriceCharting lists no SP70 or MS70 sales for the 2016-W Burnished Silver Eagle (checked Nov 29, 2026). ' + BLOCKED },
  img_7984: { grade: 'ANACS PR70 Deep Cameo', metal: 'XAG', oz: 1,
    rows: [['PriceCharting guide, PR70', 146.88], ['Recent PCGS PR70 sold avg (n=5)', 130.78]],
    source: 'PriceCharting, 2017 S Proof Silver Eagle; PCGS PR70 sales Nov 2-7, 2026 ($149.95, $149.95, $106.00, $101.00, $147.00). ANACS 70s usually trade below PCGS. Pulled Nov 29, 2026. ' + BLOCKED },
  img_7986: { grade: 'NGC MS70', metal: 'XAG', oz: 1,
    rows: [['Recent MS70 sold avg (n=5)', 89.60]],
    source: 'PriceCharting, 2016 American Silver Eagle; MS70 sales Oct 8-Nov 5, 2026 ($85.99, $77.00, $100.00, $75.00, $110.00). Its guide value is left out because it does not match this issue. Pulled Nov 29, 2026. ' + BLOCKED },
  img_8009: { grade: '.9999 fine gold, sealed', metal: 'XAU', oz: 0.016075,
    rows: [['Lowest dealer price, 0.5 g bar', 82.53], ['Average dealer price, 0.5 g bar', 95.47]],
    source: 'FindBullionPrices, half gram of gold, updated Nov 30, 2026 3:51 a.m. UTC.' },
  img_7974: { grade: '.999 fine silver, sealed', metal: 'XAG', oz: 10,
    rows: [],
    source: 'Bullion: priced from live silver spot plus a fixed premium. ' + BLOCKED },
  img_8015: { grade: 'Original Mint packaging', metal: 'XAG', oz: 0.1479,
    rows: [['USA CoinBook value, MS60', 8.64]],
    source: 'USA CoinBook, 1968 PDS Uncirculated Mint Set (numismatic values updated Feb 2026), pulled Nov 29, 2026. Silver is the 40% Kennedy half.' },
  img_7978: { grade: 'Circulated', metal: 'XAG', oz: 0.6148,
    rows: [],
    source: 'No verified sold data for this set. Silver: dime, quarter and half (90%). ' + BLOCKED },
  img_7980: { grade: 'Circulated to about uncirculated', metal: 'XAG', oz: 0.6711,
    rows: [],
    source: 'No verified sold data for this set. Silver: war nickel (35%), dime, quarter and half (90%). ' + BLOCKED },
  img_7972: { grade: 'Proof, in capsule', metal: 'XAG', oz: 0.3617,
    rows: [['PriceCharting guide, ungraded proof', 26.00], ['PriceCharting guide, PR64', 29.00], ['Recent sold avg (n=5)', 26.02]],
    source: 'PriceCharting, 1960 Proof Franklin Half Dollar; 5 sales Nov 14-21, 2026 ($20.00, $18.55, $32.00, $33.56, $26.00). Pulled Nov 29, 2026. ' + BLOCKED },
};
