import { MODMAKER_URL } from "./modmaker";

const isCI_GitHub = typeof process.env.GITHUB_REPOSITORY === "string";

export function makeNavBar(
  lastUpdated: string,
  diffVer: string,
  locale: string = "en",
) {
  const base = locale === "en" ? "" : `/${locale}`;

  const getText = (key: string): string => {
    const translations: Record<string, Record<string, string>> = {
      en: {
        archive: "Archive",
        decompiled: "Decompiled",
        sources: "Sources",
        external: "External",
      },
      ja: {
        archive: "アーカイブ",
        decompiled: "Decompiled",
        sources: "ソースシート",
        external: "外部",
      },
      zh: {
        archive: "归档",
        decompiled: "反编译",
        sources: "源表",
        external: "工具",
      },
    };

    const lang = locale === "zh" || locale === "ja" ? locale : "en";
    return translations[lang]?.[key] || translations.en[key] || key;
  };

  return [
    {
      text: lastUpdated,
      link: "https://github.com/Elin-Modding-Resources/Elin.Docs/commits/master/",
    },
    {
      text: getText("archive"),
      link: `${base}/articles/archive`,
      activeMatch: `${base}/articles/`,
    },
    {
      text: diffVer,
      link: `/diff/diffview`,
      activeMatch: `/diff/`,
    },
    {
      text: getText("external"),
      items: [
        {
          text: getText("decompiled"),
          link: isCI_GitHub
            ? "https://elin-modding-resources.github.io/Elin-Decompiled/"
            : "https://code.elin-modding.net/",
        },
        {
          text: "ModMaker",
          link: MODMAKER_URL,
        },
        {
          text: "Elin MCP",
          link: "https://mcp.elin-modding.net/",
        },
        {
          text: "Ylvapedia",
          link: "https://ylvapedia.wiki/",
        },
      ],
    },
    {
      text: getText("sources"),
      items: [
        {
          text: "Lang",
          link: "https://docs.google.com/spreadsheets/d/1cje2GHiKwjBd_YLYWqWlddm2YLsYnRiB",
        },
        {
          text: "SourceBlock",
          link: "https://docs.google.com/spreadsheets/d/13oxL_cQEqoTUlcWsjKZyNuAaITFGK56v",
        },
        {
          text: "SourceCard",
          link: "https://docs.google.com/spreadsheets/d/175DaEeB-8qU3N4iBTnaal1ZcP5SU6S_Z",
        },
        {
          text: "SourceChara",
          link: "https://docs.google.com/spreadsheets/d/1CJqsXFF2FLlpPz710oCpNFYF4W_5yoVn",
        },
        {
          text: "SourceGame",
          link: "https://docs.google.com/spreadsheets/d/16-LkHtVqjuN9U0rripjBn-nYwyqqSGg_",
        },
      ],
    },
  ];
}
