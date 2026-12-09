/*!
 * config.js — the ONE file to edit for site-wide settings.
 * Loaded first on every page.
 */
window.SITE_CONFIG = {

  /* ------------------------------------------------------------------
   * IMAGES — key: file name inside /images/ (or a full URL).
   * Change a value here and that image changes on EVERY page that uses it
   * (both <img> tags and CSS backgrounds). The comment shows where it is used.
   * Simplest swap: upload a new file to /images/ and put its name here.
   * ------------------------------------------------------------------ */
  imagePath: '/images/',
  images: {
    "100-mobile-service": "100-Mobile-service.png",                      // our-services
    "1200px-acura-logo": "1200px-Acura_logo.webp",                       // about-us, home
    "2148270683-qkd6ymmogh92vl350yje8p1u2xzerb1qvdb5k": "2148270683-qkd6ymmogh92vl350yje8p1u2xzerb1qvdb5k72am8.webp", // corporate
    "2148270683-qkd6ymmogh92vl350yje8p1u2xzerb1qvdb5k-2": "2148270683-qkd6ymmogh92vl350yje8p1u2xzerb1qvdb5k72am8-150x150.jpg", // corporate
    "2148958843": "2148958843.webp",                                      // about-us
    "970px-mazda-logo-with-emblem": "970px-Mazda_logo_with_emblem.webp", // about-us, home
    "a8689bec0f5e1cea21d4ce3d69cab172": "a8689bec0f5e1cea21d4ce3d69cab172.webp", // about-us, home
    "accessable": "accessable.png",                                      // our-services
    "accident-recovery-service-car-recovery-slough-15": "Accident-Recovery-Service-Car-Recovery-Slough-1536x1017.webp", // corporate
    "accident-recovery-service-car-recovery-slough-15-2": "Accident-Recovery-Service-Car-Recovery-Slough-150x150.jpg", // corporate
    "audi-3-logo-png-transparent": "audi-3-logo-png-transparent.webp",   // about-us, home
    "balance-1536x1152": "balance-1536x1152.webp",                        // mkpitstop-ca-emergency-tire-repair
    "battery-replacements": "Battery-Replacements.png",                  // our-services
    "bg-shape-img": "bg_shape_img.webp",                                  // stylesheets
    "bmw-logo": "BMW-Logo.webp",                                         // about-us, home
    "brake-repairs": "Brake-Repairs.png",                                // our-services
    "car-jump-start-services-banners-1536x1024": "Car-Jump-Start-Services-Banners-1536x1024.webp", // home
    "cfib": "CFIB.webp",                                                 // about-us, home
    "chevrolet-logo-150x69": "Chevrolet_logo-150x69.webp",               // about-us, home
    "contact1": "contact1.png",                                          // contact-us, contact-us-truck-qr-code, home
    "contact2": "contact2.png",                                          // contact-us, contact-us-truck-qr-code, home
    "contact3": "contact3.png",                                          // contact-us, contact-us-truck-qr-code
    "counter1": "counter1.png",                                          // home
    "counter2": "counter2.png",                                          // home
    "counter3": "counter3.png",                                          // home
    "counter4": "counter4.png",                                          // home
    "cropped-nissan-brand-logo-1": "cropped-nissan-brand-logo-1.webp",   // about-us, home
    "cropped-whatsapp-image-2025-04-30-at-15-12-44-3e": "cropped-WhatsApp-Image-2025-04-30-at-15.12.44_3e440e90-270x270.jpg", // stylesheets
    "cropped-whatsapp-image-2025-04-30-at-15-12-44-3e-2": "cropped-WhatsApp-Image-2025-04-30-at-15.12.44_3e440e90-32x32.jpg", // about-us, at-home-tire-change, at-home-tire-change-t, at-home-tire-change-v, contact-us, c
    "cropped-whatsapp-image-2025-04-30-at-15-12-44-3e-3": "cropped-WhatsApp-Image-2025-04-30-at-15.12.44_3e440e90-192x192.jpg", // about-us, at-home-tire-change, at-home-tire-change-t, at-home-tire-change-v, contact-us, c
    "cropped-whatsapp-image-2025-04-30-at-15-12-44-3e-4": "cropped-WhatsApp-Image-2025-04-30-at-15.12.44_3e440e90-180x180.jpg", // about-us, at-home-tire-change, at-home-tire-change-t, at-home-tire-change-v, contact-us, c
    "cta2": "cta2.avif",                                                 // emergency-mobile-tire-repair-ottawa
    "diagnostic-scans": "Diagnostic-Scans.png",                          // our-services
    "emergency-roadside-assistance": "Emergency-Roadside-Assistance.png", // our-services
    "fce3bd240da89d7263c426fa99e5f316": "fce3bd240da89d7263c426fa99e5f316.webp", // about-us, home
    "flat-tyres-service-qxdn85vwivlor8xn4rcmcfnzz7kfo": "Flat-Tyres-Service-qxdn85vwivlor8xn4rcmcfnzz7kfollb19i57zp9r4.webp", // home, mobile-tire-repair-ottawa
    "flexible-operating-hours": "Flexible-operating-hours.png",          // our-services
    "ford-logo": "Ford-Logo.webp",                                       // about-us, home
    "genesis-logo-transparent-150x67": "Genesis_Logo_-_Transparent-150x67.webp", // about-us, home
    "google-review": "google-review.webp",                               // about-us, home
    "headlight-polishing": "Headlight-Polishing.png",                    // our-services
    "history-of-the-cadillac-emblem-2-1024x693-1-1": "History-of-the-Cadillac-Emblem-2-1024x693-1-1.webp", // about-us, home
    "honda-logo": "honda-logo.png",                                      // about-us, home
    "hook-removebg-preview-1-1-3": "hook-removebg-preview-1-1-3.png",    // winter-tire-change
    "hyundai-logo": "Hyundai-Logo.webp",                                 // about-us, home
    "infinity-logo-ac7ad6e9fe-seeklogo": "infinity-logo-AC7AD6E9FE-seeklogo.webp", // about-us, home
    "kia-logo2": "KIA_logo2.webp",                                       // about-us, home
    "logo": "logo.jpg",                                                  // about-us, contact-us, contact-us-truck-qr-code, corporate, home, our-services, thank-you, 
    "logo-2": "logo.webp",                                               // about-us, home
    "logo-2x": "logo-2x.webp",                                           // about-us, home
    "map": "map.avif",                                                   // stylesheets
    "mercedes-benz-logo-gradient": "Mercedes_Benz_logo_gradient.webp",   // about-us, home
    "mobile-tire-replacement": "Mobile-tire-replacement.png",            // our-services
    "muscular-man-is-fixing-car-s-wheel-with-special-": "muscular-man-is-fixing-car-s-wheel-with-special-tool-auto-service-scaled-1-1024x620.webp", // winter-tire-change
    "nail-in-tire-min-1-1": "Nail-in-Tire-min-1-1.jpg",                  // mkpitstop-ca-emergency-tire-repair
    "pexels-gustavo-fring-6870330-1-3": "pexels-gustavo-fring-6870330-1-3.webp", // at-home-tire-change, at-home-tire-change-t, at-home-tire-change-v, early-bird-discount-bef
    "pexels-jonathan-reynaga-861774-17429095": "pexels-jonathan-reynaga-861774-17429095.webp", // home
    "pp": "pp.webp",                                                      // about-us, corporate, home
    "pp-1": "pp-1.jpg",                                                  // corporate
    "pp-1-150x150": "pp-1-150x150.jpg",                                  // corporate
    "pp-1-2": "pp-1.webp",                                                // home
    "pp-150x150": "pp-150x150.jpg",                                      // corporate
    "pp-2": "pp-2.jpg",                                                  // about-us, home
    "service1-e1773827917422": "service1-e1773827917422.avif",           // emergency-mobile-tire-repair-ottawa
    "service1-e1773827917422-150x150": "service1-e1773827917422-150x150.avif", // mobile-tire-repair-ottawa
    "service2": "service2.webp",                                          // emergency-mobile-tire-repair-ottawa, mobile-tire-repair-ottawa
    "service3-e1773827890922": "service3-e1773827890922.webp",            // emergency-mobile-tire-repair-ottawa, mobile-tire-repair-ottawa
    "service6": "service6.avif",                                         // emergency-mobile-tire-repair-ottawa, mobile-tire-repair-ottawa
    "servicing": "Servicing.png",                                        // our-services
    "star": "star.webp",                                                  // winter-tire-change
    "tesla-logo-150x150": "tesla-logo-150x150.webp",                     // about-us, home
    "tia-150x84": "tia-150x84.webp",                                     // about-us, home
    "tia-certified-tire-technicians": "TIA-Certified-Tire-Technicians.png", // our-services
    "tire": "tire.png",                                                  // home
    "tire-mount-balance": "Tire-Mount-Balance.png",                      // our-services
    "tire-repairs": "Tire-Repairs.png",                                  // our-services
    "tire-rotation": "Tire-Rotation.png",                                // our-services
    "tire-storage": "Tire-Storage.png",                                  // our-services
    "tire-wheel-sales": "Tire-Wheel-Sales.png",                          // our-services
    "truck-tires-png-tires-in-the-country-14-1-3-1": "truck-tires-png-tires-in-the-country-14-1-3-1.png", // winter-tire-change
    "unnamed": "unnamed.webp",                                           // about-us, home
    "vehicle-towing-for-auto-recycling": "Vehicle-Towing-for-Auto-Recycling.png", // our-services
    "volkswagen-auto-eps-vector-logo": "volkswagen-auto-eps-vector-logo.webp", // about-us, home
    "whatsapp-image-2025-04-30-at-15-12-44-3e440e90-1": "WhatsApp-Image-2025-04-30-at-15.12.44_3e440e90-150x111.jpg", // about-us, at-home-tire-change, at-home-tire-change-t, at-home-tire-change-v, contact-us, c
  },

  /* ------------------------------------------------------------------
   * PHONE NUMBERS — 'number in the page' : 'number to show/dial'.
   * Change the right-hand side to change that number everywhere.
   * Visitors from Google Ads automatically get the Google forwarding
   * number instead (via GTM), on every phone number on the page.
   * ------------------------------------------------------------------ */
  phones: {
    "236-708-5447": "236-708-5447",
    "343-500-8860": "343-500-8860",
    "437-800-0405": "437-800-0405",
    "587-330-2353": "587-330-2353",
    "613-489-1112": "613-489-1112",
    "613-703-0752": "613-703-0752",
    "613-704-2704": "613-704-2704",
    "877-884-2555": "877-884-2555",
  },
  googleForwarding: true,   // false = never swap to Google forwarding numbers
  googleWaitSeconds: 10,    // how long to wait for the GTM call tag to load

  /* ------------------------------------------------------------------
   * DYNAMIC AREA & KEYWORD (landing pages)
   *   ?loc_physical_ms={loc_physical_ms}  -> area name from areas.js (your sheet)
   *   ?area=Ottawa                        -> area typed in the URL (if allowed)
   *   ?keyword={keyword}                  -> replaces the service keyword
   * Without parameters pages show "Your Area & Nearby" and their own keyword.
   * ------------------------------------------------------------------ */
  defaultArea: 'Your Area & Nearby',     // text in the pages that gets replaced
  areaParams: ['loc_physical_ms', 'loc_interest_ms'],
  allowAreaParam: true,
  keywordParam: 'keyword'
};
