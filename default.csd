<CsoundSynthesizer>
<CsOptions>
-n -d -+rtmidi=NULL -M0 -Q0
</CsOptions>
<CsInstruments>
sr = 44100
ksmps = 32
nchnls = 2
0dbfs = 1

massign 0, 1

instr 1
    kvol chnget "V"
    kcut chnget "cutoff"
    kres chnget "resonance"
    irel chnget "release"

    inote notnum
    ivel veloc 0, 1
    ifreq = cpsmidinn(inote)

    aenv madsr 0.01, 0.12, 0.7, max:i(0.02, irel)
    asig vco2 ivel * 0.25, ifreq
    afilt moogladder asig, limit(kcut, 80, 16000), limit(kres, 0, 0.92)
    aout = afilt * aenv * kvol
    outs aout, aout
endin

</CsInstruments>
<CsScore>
f 0 360000
</CsScore>
</CsoundSynthesizer>
