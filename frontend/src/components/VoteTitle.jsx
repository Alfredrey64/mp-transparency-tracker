import { commonsLine } from "../lib/voteLines";

// What a vote was for, in plain words. Its own small file so places that are part
// of the eagerly loaded bundle can pull it (and the written lines) in lazily.
export default function VoteTitle({ vote }) {
  return <>{commonsLine(vote).line}</>;
}
