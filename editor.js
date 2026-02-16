/**
 * Exzent Typewriter — Gutenberg Block Editor
 */
(function () {
  "use strict";

  const { registerBlockType } = wp.blocks;
  const {
    InspectorControls,
    useBlockProps,
    BlockControls,
    JustifyContentControl,
  } = wp.blockEditor;
  const {
    PanelBody,
    TextControl,
    ToggleControl,
    RangeControl,
    SelectControl,
    Button,
  } = wp.components;
  const { __ } = wp.i18n;

  registerBlockType("exzent/typewriter", {
    edit: function ({ attributes, setAttributes }) {
      const {
        staticText,
        prefix,
        words,
        typeSpeed,
        deleteSpeed,
        pauseBetween,
        humanize,
        cursorChar,
        showCursor,
        startDelay,
        tag,
        verticalAlign,
      } = attributes;

      // justifyContent is stored by WP in layout or style — we read it for preview
      const justify = attributes.style?.layout?.selfStretch
        ? undefined
        : attributes.justifyContent || "center";

      const textAlignMap = {
        left: "left",
        center: "center",
        right: "right",
      };
      const textAlign = textAlignMap[justify] || "center";

      const blockProps = useBlockProps({
        style: { textAlign: textAlign, alignSelf: verticalAlign },
      });

      // Word list management
      const updateWord = (index, value) => {
        const newWords = [...words];
        newWords[index] = value;
        setAttributes({ words: newWords });
      };

      const addWord = () => {
        setAttributes({ words: [...words, ""] });
      };

      const removeWord = (index) => {
        setAttributes({ words: words.filter((_, i) => i !== index) });
      };

      const moveWord = (index, direction) => {
        const newWords = [...words];
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= newWords.length) return;
        [newWords[index], newWords[newIndex]] = [
          newWords[newIndex],
          newWords[index],
        ];
        setAttributes({ words: newWords });
      };

      return wp.element.createElement(
        wp.element.Fragment,
        null,

        // Toolbar: Justify control
        wp.element.createElement(
          BlockControls,
          { group: "block" },
          wp.element.createElement(JustifyContentControl, {
            allowedControls: ["left", "center", "right"],
            value: justify,
            onChange: (val) => setAttributes({ justifyContent: val }),
          }),
        ),

        // Inspector (Sidebar Settings)
        wp.element.createElement(
          InspectorControls,
          null,
          // Words Panel
          wp.element.createElement(
            PanelBody,
            { title: __("Wörter", "exzent-typewriter"), initialOpen: true },
            wp.element.createElement(TextControl, {
              label: __("Statischer Text (Zeile 1)", "exzent-typewriter"),
              value: staticText,
              onChange: (val) => setAttributes({ staticText: val }),
            }),
            wp.element.createElement(TextControl, {
              label: __("Prefix (vor jedem Wort)", "exzent-typewriter"),
              value: prefix,
              onChange: (val) => setAttributes({ prefix: val }),
              help: __(
                'z.B. "Und " — wird nicht animiert',
                "exzent-typewriter",
              ),
            }),
            wp.element.createElement(
              "div",
              { style: { marginBottom: "12px" } },
              wp.element.createElement(
                "label",
                {
                  style: {
                    fontWeight: 600,
                    display: "block",
                    marginBottom: "8px",
                  },
                },
                __("Rotierende Wörter", "exzent-typewriter"),
              ),
              ...words.map((word, i) =>
                wp.element.createElement(
                  "div",
                  {
                    key: i,
                    style: {
                      display: "flex",
                      gap: "4px",
                      marginBottom: "4px",
                      alignItems: "center",
                    },
                  },
                  wp.element.createElement(
                    "span",
                    {
                      style: {
                        color: "#757575",
                        fontSize: "12px",
                        minWidth: "20px",
                      },
                    },
                    i + 1 + ".",
                  ),
                  wp.element.createElement("input", {
                    type: "text",
                    value: word,
                    onChange: (e) => updateWord(i, e.target.value),
                    style: { flex: 1, padding: "4px 8px" },
                  }),
                  wp.element.createElement(Button, {
                    isSmall: true,
                    icon: "arrow-up-alt2",
                    onClick: () => moveWord(i, -1),
                    disabled: i === 0,
                  }),
                  wp.element.createElement(Button, {
                    isSmall: true,
                    icon: "arrow-down-alt2",
                    onClick: () => moveWord(i, 1),
                    disabled: i === words.length - 1,
                  }),
                  wp.element.createElement(Button, {
                    isSmall: true,
                    icon: "trash",
                    isDestructive: true,
                    onClick: () => removeWord(i),
                  }),
                ),
              ),
              wp.element.createElement(
                Button,
                {
                  isSecondary: true,
                  isSmall: true,
                  onClick: addWord,
                  style: { marginTop: "8px" },
                },
                __("+ Wort hinzufügen", "exzent-typewriter"),
              ),
            ),
          ),

          // Timing Panel
          wp.element.createElement(
            PanelBody,
            { title: __("Timing", "exzent-typewriter"), initialOpen: false },
            wp.element.createElement(RangeControl, {
              label: __("Tippgeschwindigkeit (ms)", "exzent-typewriter"),
              value: typeSpeed,
              onChange: (val) => setAttributes({ typeSpeed: val }),
              min: 30,
              max: 200,
              step: 5,
            }),
            wp.element.createElement(RangeControl, {
              label: __("Löschgeschwindigkeit (ms)", "exzent-typewriter"),
              value: deleteSpeed,
              onChange: (val) => setAttributes({ deleteSpeed: val }),
              min: 20,
              max: 150,
              step: 5,
            }),
            wp.element.createElement(RangeControl, {
              label: __("Pause zwischen Wörtern (ms)", "exzent-typewriter"),
              value: pauseBetween,
              onChange: (val) => setAttributes({ pauseBetween: val }),
              min: 500,
              max: 5000,
              step: 100,
            }),
            wp.element.createElement(RangeControl, {
              label: __("Startverzögerung (ms)", "exzent-typewriter"),
              value: startDelay,
              onChange: (val) => setAttributes({ startDelay: val }),
              min: 0,
              max: 5000,
              step: 100,
            }),
            wp.element.createElement(ToggleControl, {
              label: __("Menschliches Tippen", "exzent-typewriter"),
              help: __(
                "Variable Tippgeschwindigkeit mit gelegentlichen Pausen",
                "exzent-typewriter",
              ),
              checked: humanize,
              onChange: (val) => setAttributes({ humanize: val }),
            }),
          ),

          // Display Panel
          wp.element.createElement(
            PanelBody,
            {
              title: __("Darstellung", "exzent-typewriter"),
              initialOpen: false,
            },
            wp.element.createElement(SelectControl, {
              label: __("HTML-Tag", "exzent-typewriter"),
              value: tag,
              options: [
                { label: "p", value: "p" },
                { label: "div", value: "div" },
                { label: "span", value: "span" },
                { label: "h2", value: "h2" },
                { label: "h3", value: "h3" },
              ],
              onChange: (val) => setAttributes({ tag: val }),
              help: __(
                "p empfohlen. H-Tags nicht für animierten Text verwenden (SEO).",
                "exzent-typewriter",
              ),
            }),
            wp.element.createElement(SelectControl, {
              label: __("Vertikale Ausrichtung", "exzent-typewriter"),
              value: verticalAlign,
              options: [
                { label: __("Oben", "exzent-typewriter"), value: "flex-start" },
                { label: __("Mitte", "exzent-typewriter"), value: "center" },
                { label: __("Unten", "exzent-typewriter"), value: "flex-end" },
              ],
              onChange: (val) => setAttributes({ verticalAlign: val }),
              help: __(
                "Wirkt in Spalten- und Flex-Layouts (z.B. Gruppe mit Row/Stack).",
                "exzent-typewriter",
              ),
            }),
            wp.element.createElement(ToggleControl, {
              label: __("Cursor anzeigen", "exzent-typewriter"),
              checked: showCursor,
              onChange: (val) => setAttributes({ showCursor: val }),
            }),
            showCursor &&
              wp.element.createElement(TextControl, {
                label: __("Cursor-Zeichen", "exzent-typewriter"),
                value: cursorChar,
                onChange: (val) => setAttributes({ cursorChar: val }),
              }),
          ),
        ),

        // Editor Preview
        wp.element.createElement(
          "div",
          blockProps,
          wp.element.createElement(
            "div",
            {
              style: {
                padding: "20px",
                border: "1px dashed #ccc",
                borderRadius: "4px",
                textAlign: textAlign,
              },
            },
            wp.element.createElement(
              "div",
              {
                style: {
                  fontSize: "0.85em",
                  color: "#757575",
                  marginBottom: "8px",
                },
              },
              "✦ Typewriter Animation",
            ),
            wp.element.createElement(
              tag,
              { style: { margin: "4px 0" } },
              staticText,
            ),
            wp.element.createElement(
              tag,
              { style: { margin: "4px 0" } },
              prefix,
              wp.element.createElement(
                "span",
                {
                  style: {
                    borderRight: showCursor ? "2px solid currentColor" : "none",
                    paddingRight: "2px",
                  },
                },
                words[0] || "…",
              ),
            ),
            words.length > 1 &&
              wp.element.createElement(
                "div",
                {
                  style: {
                    fontSize: "0.75em",
                    color: "#999",
                    marginTop: "8px",
                  },
                },
                "↻ " + words.join(" → "),
              ),
          ),
        ),
      );
    },

    // Dynamic block — rendered via PHP
    save: function () {
      return null;
    },
  });
})();
