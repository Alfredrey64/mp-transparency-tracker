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
