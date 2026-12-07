import LEADERS from "../data/partyLeaders.json";

// Which entry in the leaders data (the key is the party's name on the Party History page) belongs to each manifesto and quiz party.
const LEADER_OF = { labour: "Labour Party", conservative: "Conservative Party", "liberal-democrat": "Liberal Democrats", "reform-uk": "Reform UK", green: "Green Party", snp: "Scottish National Party", "plaid-cymru": "Plaid Cymru", dup: "Democratic Unionist Party", "sinn-fein": "Sinn Féin", sdlp: "Social Democratic & Labour Party", alliance: "Alliance" };

export const leaderOf = (partyKey) => LEADERS.leaders[LEADER_OF[partyKey]];
