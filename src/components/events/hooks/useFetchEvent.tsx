import { useEventQuery } from "./useEventQueries";

const useFetchEvent = (id: string, enabled = true) =>
  useEventQuery(id, { enabled });

export default useFetchEvent;
