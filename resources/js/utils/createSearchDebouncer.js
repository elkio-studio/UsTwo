// Temporiza búsquedas sin depender del estado de React.
export default function createSearchDebouncer(
  setTimer = setTimeout,
  clearTimer = clearTimeout,
) {
  let timer = null;
  function cancel() {
    if (timer !== null) clearTimer(timer);
    timer = null;
  }
  function flush(callback) {
    cancel();
    return callback();
  }
  function schedule(callback) {
    cancel();
    timer = setTimer(() => {
      timer = null;
      callback();
    }, 350);
  }
  return { schedule, flush, cancel };
}
