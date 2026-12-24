// NFX Timeline store data. Edit prices, packages, features and payment details here only.
window.NFX = {
  product: "NFX Timeline",
  version: "0.65.0",
  supportEmail: "nfxmotionplugins@gmail.com",
  // License server (Cloudflare Worker). Used by account/ (My License page).
  licenseApi: "https://license.nfxmotion.com",
  // The official seller (the Stripe account owner). Shown on the store and the legal page when filled.
  seller: { name: "", business: "", country: "" },   // TODO: partner's name + country as on Stripe
  credits: "Made by Yaman",                            // footer line; the seller's name is added after it automatically
  links: { youtube: "", instagram: "https://www.instagram.com/nfxtimeline/" },              // TODO: fill when the launch video is posted
  launchVideo: "/nfxtimeline/media/launch.mp4",                    // 1:1, 55 s (web copy of Desktop\Final\Final V1 1_1.mp4)
  launchPoster: "/nfxtimeline/media/launch_poster.jpg",
  guideVideo: "",                                     // TODO: quick-guide link (YouTube URL or media/guide.mp4); empty = "coming soon" slot

  blenderVersions: ["5.3", "5.2", "5.1", "5.0"],

  // Launch offer: shows the regular price (price + off) crossed out. Set launch to null to end the offer.
  launch: { off: 20, label: "Launch discount" },

  packages: [
    { id: "basic", name: "Basic", price: 29,
      tagline: "The timeline itself. Layers, keyframes, bounce.",
      groups: ["core", "keys", "bounce"] },
    { id: "pro", name: "Pro", price: 39,
      tagline: "Animate anything: motion effects, paths, squash-and-stretch and rolling.",
      groups: ["core", "keys", "bounce", "motion", "paths", "flex"] },
    { id: "full", name: "Full", price: 49, best: true,
      tagline: "Every feature, every tool, every future update.",
      groups: ["core", "keys", "bounce", "motion", "paths", "flex", "rigs", "shapes", "look"] }
  ],

  // group -> name, shown on the price cards and in the summary
  groups: {
    core:   "Layer timeline, Anchor Point, Parent & Pre-compose",
    keys:   "Keyframe tools, Flow, Velocity & Copy Ease",
    bounce: "Bounce, Elastic & Overshoot",
    motion: "Motion Effects on any property",
    paths:  "Motion Paths, NFX Paths & Path Deform",
    flex:   "Flex Rig & Roll on Surface",
    rigs:   "Proximity & Repeater",
    shapes: "NFX Shapes, Morph, Stroke, Reveal, Deform & Bend",
    look:   "Glow, Materials, Grime, Studio, Ripple & Path Particles"
  },

  // One card per feature, in package order: Basic, then Pro, then Full.
  // video: path to a screen recording in media/features/ (empty = placeholder shown)
  features: [
    // ---------- Basic
    { group: "core", title: "A real layer timeline inside Blender",
      text: "Every object is a layer and every property has its own row and keys. Trim, split, rename and reorder layers, with label colours. Click a property to see only its curve; Shift+F3 jumps to the Graph Editor and back.",
      video: "media/new/layers.mp4",
      top: 1, short: "Every object is a layer with its own rows and keys. Trim, split, offset and reorder them like you would in a motion design app." },
    { group: "core", title: "Anchor Point",
      text: "Move the pivot to any of 27 box points (front, top or side, near, middle or far) without the object moving on screen. Rotate and scale from exactly where you want.",
      video: "media/features/02.mp4" },
    { group: "core", title: "Parent & Null Objects",
      text: "Parent layers straight from the timeline and add a null in one shortcut, so a whole group moves, turns and scales together while each layer keeps its own animation.",
      video: "media/features/parent.mp4" },
    { group: "core", title: "Pre-compose",
      text: "Group the selected layers into one pre-comp, then animate the whole group as a single layer.",
      video: "media/features/precomp.mp4" },
    { group: "keys", title: "Keyframes you can actually read",
      text: "Keyframe types, Edit Value, Copy and Paste keyframes, Time-Reverse, and auto-key that only keys what you really changed.",
      video: "media/features/03.mp4" },
    { group: "keys", title: "Flow",
      text: "Shape an ease as one curve with two handles, pick a preset like Snappy or Out Back, and apply it to every selected move at once.",
      video: "media/new/flow.mp4",
      top: 2, short: "Shape the ease as one curve, pick a preset like Snappy or Out Back, and apply it to every selected move at once." },
    { group: "keys", title: "Keyframe Velocity",
      text: "Type the incoming and outgoing speed and influence of a key as numbers, for exact, repeatable eases.",
      video: "media/features/velocity.mp4" },
    { group: "keys", title: "Copy & Paste Ease",
      text: "Copy the ease of one move and paste it on any other keys, so every move in the scene shares the same feel.",
      video: "media/features/copyease.mp4" },
    { group: "bounce", title: "Bounce, Elastic & Overshoot",
      text: "Elastic and Bounce controllers on Position, Scale and Rotation, with Amplitude, Frequency, Decay and Gravity sliders. Your own keyframes are never touched, and no Python drivers are needed.",
      video: "media/new/bounce.mp4",
      top: 3, short: "Add bounce or overshoot with sliders. Your own keyframes stay untouched, and no drivers are needed." },
    // ---------- Pro
    { group: "motion", title: "Motion Effects on any property",
      text: "Elastic, Bounce, Back & Over and Wiggle on anything that has keys: bones, modifier values, materials. Your keys stay editable.",
      video: "media/new/effects.mp4" },
    { group: "paths", title: "Motion Paths you can edit",
      text: "Turn any move into an editable path, rove it across time for constant speed, then bake it back to keyframes.",
      video: "media/new/path.mp4",
      top: 4, short: "Turn any move into a path you can edit, give it constant speed, then bake it back to keyframes." },
    { group: "paths", title: "NFX Paths",
      text: "Draw clean paths, then smooth, align and level their points, and make any object follow them.",
      video: "media/features/nfxpaths.mp4" },
    { group: "paths", title: "Path Deform",
      text: "Bend a whole mesh along a curve and slide it along the path, like a snake or a ribbon.",
      video: "media/features/09.mp4" },
    { group: "flex", title: "Flex Rig",
      text: "Turn any mesh into a soft, bendy rig with three controls: squash, stretch, bend and twist it while it keeps its volume, then key whole poses in one click.",
      video: "media/features/flex.mp4" },
    { group: "flex", title: "Roll on Surface",
      text: "Objects that truly roll by themselves when you key their Position: cubes tumble over their corners, round shapes roll smoothly.",
      video: "media/features/11.mp4" },
    // ---------- Full
    { group: "rigs", title: "Proximity Trigger",
      text: "A leader object plays your keyframes by distance: far away = first key, right on top = last key. Works on any keyed property, live, with Radius, Falloff and Invert.",
      video: "media/new/proximity.mp4",
      top: 6, short: "One object plays the animation of others as it gets close. Live, on any keyed property." },
    { group: "rigs", title: "NFX Repeater",
      text: "Clone a layer into a pattern with count, spread and random seed, and animate all copies at once with offsets.",
      video: "media/new/repeater.mp4",
      top: 5, short: "Clone a layer into a pattern and animate all the copies at once with offsets." },
    { group: "shapes", title: "NFX Shapes",
      text: "Twenty ready parametric shapes for motion design, added in one click and editable at any time.",
      video: "media/features/shapes.mp4" },
    { group: "shapes", title: "NFX Morph",
      text: "Smooth morphs between any two shapes, with a quality check before you animate.",
      video: "media/new/morph.mp4" },
    { group: "shapes", title: "Stroke & Outline",
      text: "Animated strokes and outlines on any mesh: draw them on and animate them from the timeline.",
      video: "media/features/stroke.mp4" },
    { group: "shapes", title: "Reveal",
      text: "Reveal wipes led by an Empty, for build-up animations where an object appears piece by piece.",
      video: "media/new/reveal.mp4" },
    { group: "shapes", title: "Twist, Wave & Taper",
      text: "Deformers led by an Empty: twist, wave and taper any mesh and animate it from the timeline.",
      video: "media/features/deform.mp4" },
    { group: "shapes", title: "NFX Bend",
      text: "A bend deformer fitted to the object: bend, curl and roll up any mesh with one modifier, and animate it from the timeline.",
      video: "media/new/bend.mp4" },
    { group: "look", title: "NFX Glow",
      text: "One-click bloom on any object, with colour and strength you can animate.",
      video: "media/features/glow.mp4" },
    { group: "look", title: "NFX Materials",
      text: "Ready-made looks for motion design: grid, holographic, stripes, glass, neon and more, applied in one click.",
      video: "media/new/materials.mp4" },
    { group: "look", title: "NFX Grime",
      text: "Scratches, dust, smudges and fingerprints that stick to the surface, with one slider for each.",
      video: "media/features/grime.mp4" },
    { group: "look", title: "NFX Studio",
      text: "A soft studio light rig and backdrop, fitted to your scene and your view in one click.",
      video: "media/features/studio.mp4" },
    { group: "look", title: "NFX Ripple",
      text: "Surface ripples that start where and when you want, for drops, impacts and water.",
      video: "media/features/ripple.mp4" },
    { group: "look", title: "Path Particles",
      text: "Light copies of any object flowing along a path, with density, scale, scatter, wiggle and speed controls. Edit or animate the path and the flow follows it live.",
      video: "media/features/particles.mp4" }
  ],
  // Checkout = Stripe Payment Links made by the partner (https://buy.stripe.com/...).
  // While basic/pro/full are empty the store shows "Coming soon". Fill all 3 to open the store.
  // Upgrade links are used on My License (the key and e-mail are added to the link automatically).
  stripe: {
    basic: "https://buy.stripe.com/aFa6oG0UT5RD3ec8X4f3a00",
    pro: "https://buy.stripe.com/aFafZgavt5RDeWU0qyf3a01",
    full: "https://buy.stripe.com/4gMaEWgTRfsdg0Y8X4f3a02",
    upgrade: { "basic-pro": "https://buy.stripe.com/9B6aEWeLJ93P3ecehof3a03",
               "basic-full": "https://buy.stripe.com/14AcN4eLJ5RD7us0qyf3a04",
               "pro-full": "https://buy.stripe.com/5kQdR8fPN2Fr020a18f3a05" }
  }
};
