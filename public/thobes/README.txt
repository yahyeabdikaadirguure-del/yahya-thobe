hero.jpg is stitched from the four full-length panels of the supplier sheet, so
the homepage banner shows the whole colour range at once. If you look closely the
mosque background steps between panels — replace it with a single wide photo when
you have one. Shoot landscape, roughly 2:1, at least 2000px wide.

Five Emirati kandura photos, one per colour, cut from the supplier sheet.

  emirati-white.jpg    620 x 1240   full length
  emirati-cream.jpg    620 x 1240   full length
  emirati-grey.jpg     620 x 1240   full length
  emirati-navy.jpg     620 x 1240   full length
  emirati-black.jpg    620 x  671   NECKLINE CLOSE-UP ONLY

BLACK NEEDS A FULL-LENGTH PHOTO. The source sheet only had a cropped banner for
it, so the tile shows the collar and tassel rather than the whole garment. It is
set to `fit: "contain"` in lib/products.js so it sits neatly instead of being
cropped to nonsense. When you have a proper shot, save it over
emirati-black.jpg and delete the `fit` line from that product.

ADDING THE OTHER CUTS LATER

When the Saudi, Omani, Kuwaiti and Moroccan cuts arrive, save their photos here
and copy an existing block in lib/products.js. Frames are 1:2 (twice as tall as
wide), so shoot and export at 620x1240 to match.

SHOOTING YOUR OWN

Full length, head to hem, subject centred, same wall and same distance every
time. Daylight near a window, sun off to one side, no flash. A consistent set of
average photos looks more professional than a mixed set of good ones.

Also take a close-up of the collar and tassel per colour — list it as a second
entry in that product's `images` array and it becomes a thumbnail:

    images: ["/thobes/emirati-navy.jpg", "/thobes/emirati-navy-collar.jpg"]

Keep each file under 300KB or the shop will crawl on mobile data. These five are
43-80KB each.
