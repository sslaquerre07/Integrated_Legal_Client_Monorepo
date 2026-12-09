import type { ViewerConfig } from "@embedpdf/viewer-react";
export const config: ViewerConfig = {
  readOnly: false, // need to this be false - or commenting would be disabled

  layout: (layout) =>
    layout.add({ custom: "back" }, { to: "main", before: "menu:document" }),

  plugins: {
    stage: {
      flow: "paged", // on-load, page by page scrolling is default
    },
    commands: {
      disabledCommands: [
        "view:rotate-clockwise",
        "view:rotate-counterclockwise",
      ],
    },
  },

  features: {
    annotations: false,
    "annotations.highlight": false,
    "annotations.markup": false,
    "annotations.drawing": false,
    "annotations.text": false,
    "annotations.notes": false, // Stick Pads
    "annotations.links": false,

    shapes: false,
    stamps: false,

    comments: false, // for now, we'll implement our own comment system
    "comments.writing": false,

    // Some PDFs have INPUT text boxes, checkboxes, and dropdowns (Need to Discuss with Sponsor)
    forms: false,
    "forms.filling": false,
    "forms.building": false,

    // LOL Potentially, we could enable it if we are not verifying user identity?
    signatures: false,
    "signatures.signing": false,
    "signatures.checking": false,

    redaction: false, // I think this would be neat for the Law Firm?

    measurement: false,
    pages: false, // rotate, move, insert, delete pages

    attachments: false,
    "attachments.adding": false,

    outline: true, // allow navigation if there's a table of contents
    "outline.editing": false,

    text: true,
    "text.selection": true,
    "text.copy": true,
    search: true,
    thumbnails: true,
    snapshots: true, // Question: Should we include the built in screenshot tool they have?

    documents: true,
    "documents.open": false, // Internally, we'll decide which pdfs to view
    "documents.download": true,
    "documents.print": true,
    "documents.tabs": false, // Question: We don't allow anyone to open multiple pdfs at once right?
  },
};
