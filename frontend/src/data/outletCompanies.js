// The company that publishes each outlet on the In the news page, by its Companies House number. Only where a source read named the company: an outlet left out has no
// company on the UK register (the BBC), is a listed company nobody controls, or the publishing company could not be confirmed. The collector
// (pipeline/news/fetch-company-register.js) starts here and follows each controlling company upwards, so a sale further up is picked up without anyone typing it.
export const PUBLISHERS = {
  standard: "06770098",
  independent: "07320345",
  gbnews: "12859339",
  mail: "00084121",
  metro: "00084121",
  guardian: "00908396",
  sun: "00679215",
  ft: "00227590",
  sky: "02906991",
  cityam: "15016484",
  statesman: "03143654",
  byline: "13659619",
  politicshome: "07291783",
  conhome: "07053162",
  politicscouk: "07092149",
  lff: "06978729",
  nationcymru: "11423101",
  herald: "SC011138",
  national: "SC011138",
  scotsman: "11573101",
};

// Companies the register names as controlling another without giving their number, so the collector cannot find them by itself.
export const ALSO = ["06764905", "00081701"];

// Who the register named at each step of each chain when the owners in outletOwners.js were last checked against it (29 December 2026). The weekly check compares
// today's register with this and says what has changed; once the owner on the page has been checked, bring the list here up to date.
export const REVIEWED = {
  standard: ["Evgeny Lebedev","Lebedev Holdings Ltd","Lord Evgeny Lebedev","Sovereignty Media Limited"],
  independent: ["Evgeny Lebedev","Justin David Elliott Byam Shaw","Sovereignty Media Limited","Sultan Mohamed Abuljadayel"],
  gbnews: ["All Perspectives Ltd","Sir Paul Roderick Clucas Marshall"],
  mail: ["Aine Deirdre O'Reilly","DMG Media Limited","Daily Mail and General Holdings Limited","Daily Mail and General Trust plc","Francois Leo Morin","Nigel Timothy Bentley","The Right Honourable Jonathan Harold Eamond Vere 4th Viscount Rothermere","Thomas Stuart Gillespie"],
  metro: ["Aine Deirdre O'Reilly","DMG Media Limited","Daily Mail and General Holdings Limited","Daily Mail and General Trust plc","Francois Leo Morin","Nigel Timothy Bentley","The Right Honourable Jonathan Harold Eamond Vere 4th Viscount Rothermere","Thomas Stuart Gillespie"],
  guardian: ["Guardian Media Group plc","Guardian News & Media (Holdings) Limited","The Scott Trust Limited"],
  sun: ["News Corp Holdings UK & Ireland","News Corp Investments I Limited","News Corp Investments UK & Ireland","News Corp UK & Ireland Limited","News Corporation"],
  ft: ["Financial Times Group Limited"],
  sky: ["Comcast Corporation","Sky Limited","Sky New Media Ventures Limited"],
  cityam: ["FIC Shareco Limited","Matthew John Moulding"],
  statesman: ["Estel Media Holdco Limited","Michael Thomas Danson"],
  byline: ["Peter David Jukes","Stephen Robert Arthur Colegrave"],
  politicshome: ["Michael Ashcroft"],
  conhome: ["Michael Ashcroft","Political Holdings Limited"],
  politicscouk: ["William Bracken"],
  lff: ["Basit Abidin Mahmood","Elizabeth Catherine Mayhew","Henry Cole Tinsley"],
  nationcymru: ["Mark Bryan Mansfield"],
  herald: ["Gannett International Communications Inc","Gannett International Holdings LLP","Gannett UK Limited","Newsquest Capital Limited","Newsquest Limited","Newsquest Media Group Limited","Newsquest Printing (Glasgow) Limited"],
  national: ["Gannett International Communications Inc","Gannett International Holdings LLP","Gannett UK Limited","Newsquest Capital Limited","Newsquest Limited","Newsquest Media Group Limited","Newsquest Printing (Glasgow) Limited"],
  scotsman: ["Callum Nicholas Charles Denmark","Iconic Media Group Limited","Iconic Media Holdings Limited","Media Concierge (Holdings) Limited","Media Concierge Holdings Group Limited","Neo Media Holdings Group Limited","Neo Media Holdings Limited","Neo Media Publishing Limited"],
};
