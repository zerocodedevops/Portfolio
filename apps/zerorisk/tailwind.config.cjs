const path = require("node:path");
const config = {
  "darkMode": "class",
  "theme": {
    "extend": {
      "colors": {
        "on-secondary-container": "#00311f",
        "surface": "#101419",
        "on-tertiary-container": "#384658",
        "outline-variant": "#4d4635",
        "tertiary-fixed-dim": "#b9c8de",
        "surface-dim": "#101419",
        "error-container": "#93000a",
        "surface-container": "#1c2025",
        "on-primary-fixed": "#241a00",
        "primary-fixed-dim": "#e9c349",
        "inverse-primary": "#735c00",
        "surface-tint": "#e9c349",
        "inverse-on-surface": "#2d3136",
        "on-primary": "#3c2f00",
        "on-tertiary": "#233143",
        "on-secondary": "#003824",
        "surface-bright": "#36393f",
        "on-surface-variant": "#d0c5af",
        "secondary-fixed": "#6ffbbe",
        "primary-container": "#d4af37",
        "surface-container-highest": "#31353b",
        "primary-fixed": "#ffe088",
        "tertiary": "#c0d0e6",
        "on-tertiary-fixed": "#0d1c2d",
        "on-primary-container": "#554300",
        "secondary-fixed-dim": "#4edea3",
        "error": "#ffb4ab",
        "primary": "#f2ca50",
        "inverse-surface": "#e0e2ea",
        "on-tertiary-fixed-variant": "#39485a",
        "surface-container-high": "#262a30",
        "background": "#101419",
        "secondary": "#4edea3",
        "on-secondary-fixed-variant": "#005236",
        "outline": "#99907c",
        "secondary-container": "#00a572",
        "on-error": "#690005",
        "on-surface": "#e0e2ea",
        "on-background": "#e0e2ea",
        "surface-variant": "#31353b",
        "on-primary-fixed-variant": "#574500",
        "surface-container-low": "#181c21",
        "surface-container-lowest": "#0a0e13",
        "tertiary-fixed": "#d4e4fa",
        "on-error-container": "#ffdad6",
        "tertiary-container": "#a5b4ca",
        "on-secondary-fixed": "#002113"
      },
      "borderRadius": {
        "DEFAULT": "0.125rem",
        "lg": "0.25rem",
        "xl": "0.5rem",
        "full": "0.75rem"
      },
      "spacing": {
        "margin": "1.25rem",
        "space-xl": "4rem",
        "space-sm": "0.75rem",
        "space-xs": "0.375rem",
        "gutter-desktop": "2.5rem",
        "gutter": "1.5rem",
        "space-lg": "2.25rem",
        "margin-desktop": "5rem",
        "margin-tablet": "2.5rem",
        "space-md": "1.25rem"
      },
      "fontFamily": {
        "body-lg": [
          "Plus Jakarta Sans"
        ],
        "headline-lg-mobile": [
          "Playfair Display"
        ],
        "body-sm": [
          "Plus Jakarta Sans"
        ],
        "label-sm": [
          "Plus Jakarta Sans"
        ],
        "title-lg": [
          "Plus Jakarta Sans"
        ],
        "headline-md": [
          "Playfair Display"
        ],
        "body-md": [
          "Plus Jakarta Sans"
        ],
        "display-mobile": [
          "Playfair Display"
        ],
        "headline-sm": [
          "Playfair Display"
        ],
        "label-md": [
          "Plus Jakarta Sans"
        ],
        "headline-lg": [
          "Playfair Display"
        ],
        "display": [
          "Playfair Display"
        ],
        "title-sm": [
          "Plus Jakarta Sans"
        ],
        "title-md": [
          "Plus Jakarta Sans"
        ]
      },
      "fontSize": {
        "body-lg": [
          "1.125rem",
          {
            "lineHeight": "1.875rem",
            "letterSpacing": "0em",
            "fontWeight": "400"
          }
        ],
        "headline-lg-mobile": [
          "2rem",
          {
            "lineHeight": "2.5rem",
            "letterSpacing": "-0.01em",
            "fontWeight": "500"
          }
        ],
        "body-sm": [
          "0.8125rem",
          {
            "lineHeight": "1.375rem",
            "letterSpacing": "0.01em",
            "fontWeight": "400"
          }
        ],
        "label-sm": [
          "0.6875rem",
          {
            "lineHeight": "0.875rem",
            "letterSpacing": "0.12em",
            "fontWeight": "700"
          }
        ],
        "title-lg": [
          "1.375rem",
          {
            "lineHeight": "1.875rem",
            "letterSpacing": "-0.01em",
            "fontWeight": "600"
          }
        ],
        "headline-md": [
          "2.25rem",
          {
            "lineHeight": "2.75rem",
            "letterSpacing": "-0.01em",
            "fontWeight": "500"
          }
        ],
        "body-md": [
          "0.9375rem",
          {
            "lineHeight": "1.6rem",
            "letterSpacing": "0em",
            "fontWeight": "400"
          }
        ],
        "display-mobile": [
          "2.75rem",
          {
            "lineHeight": "3.25rem",
            "letterSpacing": "-0.015em",
            "fontWeight": "600"
          }
        ],
        "headline-sm": [
          "1.75rem",
          {
            "lineHeight": "2.25rem",
            "letterSpacing": "0em",
            "fontWeight": "500"
          }
        ],
        "label-md": [
          "0.75rem",
          {
            "lineHeight": "1rem",
            "letterSpacing": "0.08em",
            "fontWeight": "600"
          }
        ],
        "headline-lg": [
          "3rem",
          {
            "lineHeight": "3.5rem",
            "letterSpacing": "-0.015em",
            "fontWeight": "500"
          }
        ],
        "display": [
          "4.5rem",
          {
            "lineHeight": "5rem",
            "letterSpacing": "-0.02em",
            "fontWeight": "600"
          }
        ],
        "title-sm": [
          "1rem",
          {
            "lineHeight": "1.5rem",
            "letterSpacing": "0.01em",
            "fontWeight": "600"
          }
        ],
        "title-md": [
          "1.125rem",
          {
            "lineHeight": "1.625rem",
            "letterSpacing": "0em",
            "fontWeight": "600"
          }
        ]
      }
    }
  }
};
module.exports = { ...config, content: [path.join(__dirname, "index.html")] };
