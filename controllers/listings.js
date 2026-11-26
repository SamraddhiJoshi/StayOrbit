const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const { cloudinary } = require("../cloudConfig.js");
const mapToken = process.env.MAP_TOKEN || process.env.MAPBOX_TOKEN;
const geocodingClient = mapToken
  ? mbxGeocoding({ accessToken: mapToken })
  : null;

async function deleteCloudinaryImageIfUnused(filename, excludeListingId) {
  if (!filename || typeof filename !== "string") {
    return;
  }
  if (
    filename.startsWith("/") ||
    filename.startsWith("stayorbit-seed/") ||
    filename === "listingimage" ||
    filename === "custom-prod.svg"
  ) {
    return;
  }

  try {
    const query = { "image.filename": filename };
    if (excludeListingId) {
      query._id = { $ne: excludeListingId };
    }
    const stillReferenced = await Listing.exists(query);
    if (stillReferenced) {
      return;
    }

    await cloudinary.uploader.destroy(filename);
  } catch (err) {
    console.warn("Cloudinary image cleanup warning:", err.message);
  }
}

function getAverageRating(listing) {
  if (!listing.reviews || listing.reviews.length === 0) {
    return 0;
  }
  const total = listing.reviews.reduce(
    (sum, review) => sum + (Number(review.rating) || 0),
    0,
  );
  return total / listing.reviews.length;
}

function buildPopularDestinations(listings) {
  if (!listings || listings.length === 0) {
    return [];
  }

  const distinctCountries = new Set(
    listings.map((item) => (item.country || "").trim()).filter(Boolean),
  );
  const groupByField = distinctCountries.size >= 2 ? "country" : "location";
  const groups = new Map();

  for (const item of listings) {
    const rawName = (item[groupByField] || "").trim();
    if (!rawName) continue;

    const key = rawName.toLowerCase();
    if (!groups.has(key)) {
      groups.set(key, {
        name: rawName,
        count: 0,
        image: item.image && item.image.url ? item.image.url : "",
        sampleLocation: item.location || rawName,
      });
    }

    const entry = groups.get(key);
    entry.count += 1;
    if (!entry.image && item.image && item.image.url) {
      entry.image = item.image.url;
    }
  }

  return Array.from(groups.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);
}

// =========================
// INDEX
// =========================
module.exports.index = async (req, res) => {
  const { q, category } = req.query;
  let filter = {};
  let searchQuery = "";

  // =========================
  // SEARCH FILTER
  // =========================
  if (q && q.trim() !== "") {
    searchQuery = q.trim();
    filter.$or = [
      { title: { $regex: searchQuery, $options: "i" } },
      { location: { $regex: searchQuery, $options: "i" } },
      { country: { $regex: searchQuery, $options: "i" } },
    ];
  }

  // =========================
  // CATEGORY FILTER
  // =========================
  if (category) {
    filter.category = category;
  }

  // =========================
  // GET LISTINGS
  // =========================
  const allListings = await Listing.find(filter).populate("reviews", "rating");

  const isDefaultDiscovery = !searchQuery && !category;
  const featuredListings =
    isDefaultDiscovery && allListings.length >= 3
      ? [...allListings]
          .sort((a, b) => {
            const ratingDiff = getAverageRating(b) - getAverageRating(a);
            if (ratingDiff !== 0) return ratingDiff;
            return (b.reviews?.length || 0) - (a.reviews?.length || 0);
          })
          .slice(0, 3)
      : [];

  const popularDestinations = isDefaultDiscovery
    ? buildPopularDestinations(allListings)
    : [];

  // =========================
  // RENDER LISTINGS PAGE
  // =========================
  res.render("listings/index.ejs", {
    allListings,
    searchQuery,
    category,
    featuredListings,
    popularDestinations,
    pageTitle: searchQuery
      ? `Search: ${searchQuery}`
      : "Discover Curated Stays",
  });
};

// =========================
// NEW LISTING FORM
// =========================
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new.ejs", {
    pageTitle: "List Your Property",
  });
};

// =========================
// SHOW LISTING
// =========================
module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  res.render("listings/show.ejs", {
    listing,
    pageTitle: listing.title,
  });
};

// =========================
// CREATE LISTING
// =========================
module.exports.createListing = async (req, res, next) => {
  try {
    if (!geocodingClient) {
      req.flash(
        "error",
        "Location geocoding service is currently unavailable. Please configure MAP_TOKEN.",
      );
      return res.redirect("/listings/new");
    }

    if (!req.file) {
      req.flash("error", "Please upload an image for the property listing.");
      return res.redirect("/listings/new");
    }

    // =========================
    // MAPBOX GEOCODING
    // =========================
    const response = await geocodingClient
      .forwardGeocode({
        query: req.body.listing.location,
        limit: 1,
      })
      .send();

    // =========================
    // CHECK LOCATION
    // =========================
    if (!response.body.features.length) {
      req.flash(
        "error",
        "Location could not be found. Please enter a valid location.",
      );
      return res.redirect("/listings/new");
    }

    // =========================
    // CREATE LISTING
    // =========================
    const newListing = new Listing(req.body.listing);

    // =========================
    // OWNER
    // =========================
    newListing.owner = req.user._id;

    // =========================
    // IMAGE
    // =========================
    newListing.image = {
      url: req.file.path,
      filename: req.file.filename,
    };

    // =========================
    // GEOMETRY
    // =========================
    newListing.geometry = response.body.features[0].geometry;

    // =========================
    // SAVE
    // =========================
    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
  } catch (err) {
    next(err);
  }
};

// =========================
// EDIT FORM
// =========================
module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image && listing.image.url ? listing.image.url : "";
  if (originalImageUrl.includes("/upload")) {
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_350");
  }

  res.render("listings/edit.ejs", {
    listing,
    originalImageUrl,
    pageTitle: `Edit ${listing.title}`,
  });
};

// =========================
// UPDATE LISTING
// =========================
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;
  const existingListing = await Listing.findById(id);

  if (!existingListing) {
    req.flash("error", "Listing you requested for does not exist!");
    return res.redirect("/listings");
  }

  const previousFilename = existingListing.image && existingListing.image.filename;

  let listing = await Listing.findByIdAndUpdate(
    id,
    {
      ...req.body.listing,
    },
    {
      new: true,
    },
  );

  if (
    req.body.listing &&
    req.body.listing.location &&
    req.body.listing.location !== existingListing.location &&
    geocodingClient
  ) {
    try {
      const response = await geocodingClient
        .forwardGeocode({
          query: req.body.listing.location,
          limit: 1,
        })
        .send();

      if (response.body.features && response.body.features.length > 0) {
        listing.geometry = response.body.features[0].geometry;
        await listing.save();
      }
    } catch (geoErr) {
      // Keep existing geometry if geocoding fails during update
    }
  }

  if (typeof req.file !== "undefined") {
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();

    if (previousFilename && previousFilename !== filename) {
      await deleteCloudinaryImageIfUnused(previousFilename, listing._id);
    }
  }

  req.flash("success", "Listing Updated!");
  res.redirect(`/listings/${id}`);
};

// =========================
// DELETE LISTING
// =========================
module.exports.destroyListing = async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  if (deletedListing && deletedListing.image && deletedListing.image.filename) {
    await deleteCloudinaryImageIfUnused(
      deletedListing.image.filename,
      deletedListing._id,
    );
  }
  req.flash("success", "Listing Deleted!");
  res.redirect("/listings");
};
