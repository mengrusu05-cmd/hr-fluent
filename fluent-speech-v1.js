'use strict';

window.createFluentSpeech = function () {
  const synth = window.speechSynthesis;
  const Utterance = window.SpeechSynthesisUtterance;
  let active = null;

  function prime() {
    try {
      return synth?.getVoices() || [];
    } catch {
      return [];
    }
  }

  function voiceFor(locale) {
    const matching = prime().filter(voice =>
      voice.lang?.replace(/_/g, '-').toLowerCase() === locale.toLowerCase()
    );
    return matching.find(voice => voice.localService && voice.default)
      || matching.find(voice => voice.localService)
      || matching.find(voice => voice.default)
      || matching[0];
  }

  function release() {
    const previous = active;
    active = null;
    if (!previous) return;
    clearTimeout(previous.timer);
    const utterance = previous.utterance;
    if (utterance) {
      utterance.onstart = utterance.onboundary = utterance.onend = utterance.onerror = null;
    }
  }

  function stop() {
    const hadUtterance = active !== null;
    // Invalidate callbacks before cancel(), which can fire an error immediately.
    release();
    if (!synth) return;
    try {
      if (hadUtterance || synth.speaking || synth.pending || synth.paused) synth.cancel();
    } catch {
      // A newly started request can still try to use the engine.
    }
  }

  function play(text, { locale, rate, onEnd, onError }) {
    stop();
    if (!synth || !Utterance || typeof text !== 'string' || !text.trim()) {
      onError();
      return;
    }
    const speed = Number(rate);
    const playbackRate = Number.isFinite(speed) && speed > 0 ? Math.max(0.5, Math.min(1.5, speed)) : 1;

    function speak(voice, canRetry) {
      const request = { utterance: null, timer: null };
      active = request;
      let started = false;

      function fail() {
        if (active !== request) return;
        stop();
        if (canRetry && !started) {
          // Retry without a failing explicit voice, or use a voice that just loaded.
          speak(voice ? undefined : voiceFor(locale), false);
        } else {
          onError();
        }
      }

      function markStarted() {
        if (active !== request || started) return;
        started = true;
        clearTimeout(request.timer);
        // Some engines go silent without firing end/error after an interruption.
        request.timer = setTimeout(fail, Math.max(10000, 4000 + text.length * 150 / playbackRate));
      }

      try {
        // Keep a strong reference until the native engine finishes or is canceled.
        const utterance = request.utterance = new Utterance(text);
        utterance.lang = locale;
        utterance.rate = playbackRate;
        if (voice) utterance.voice = voice;
        utterance.onstart = utterance.onboundary = markStarted;
        utterance.onend = () => {
          if (active !== request) return;
          release();
          onEnd?.();
        };
        utterance.onerror = fail;
        request.timer = setTimeout(fail, 2500);
        // cancel() does not clear the engine's paused flag.
        if (synth.paused) synth.resume();
        synth.speak(utterance);
      } catch {
        fail();
      }
    }

    // Stay inside the initiating click even if getVoices() is still empty.
    speak(voiceFor(locale), true);
  }

  prime();
  return { play, stop, prime };
};
