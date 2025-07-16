export interface AudioNote {
  isSharp: boolean;
  audio?: HTMLAudioElement;
}

export interface AudioOctave {
  [note: string]: AudioNote;
}

export interface AudioInstrument {
  [octave: string]: AudioOctave;
}

export interface AudioFiles {
  [instrument: string]: AudioInstrument;
}

export const audioFiles: AudioFiles = {
  'guitar': {
    '2': {
      'A2': {
        'isSharp': false,
      },
      'ASharp2': {
        'isSharp': true,
      },
      'B2': {
        'isSharp': false,
      },
      'C2': {
        'isSharp': false,
      },
      'CSharp2': {
        'isSharp': true,
      },
      'D2': {
        'isSharp': false,
      },
      'DSharp2': {
        'isSharp': true,
      },
      'E2': {
        'isSharp': false,
      },
      'F2': {
        'isSharp': false,
      },
      'FSharp2': {
        'isSharp': true,
      },
      'G2': {
        'isSharp': false,
      },
      'GSharp2': {
        'isSharp': true,
      },
    },
    '3': {
      'A3': {
        'isSharp': false,
      },
      'ASharp3': {
        'isSharp': true,
      },
      'B3': {
        'isSharp': false,
      },
      'C3': {
        'isSharp': false,
      },
      'CSharp3': {
        'isSharp': true,
      },
      'D3': {
        'isSharp': false,
      },
      'DSharp3': {
        'isSharp': true,
      },
      'E3': {
        'isSharp': false,
      },
      'F3': {
        'isSharp': false,
      },
      'FSharp3': {
        'isSharp': true,
      },
      'G3': {
        'isSharp': false,
      },
      'GSharp3': {
        'isSharp': true,
      },
    },
    '4': {
      'A4': {
        'isSharp': false,
      },
      'ASharp4': {
        'isSharp': true,
      },
      'B4': {
        'isSharp': false,
      },
      'C4': {
        'isSharp': false,
      },
      'CSharp4': {
        'isSharp': true,
      },
      'D4': {
        'isSharp': false,
      },
      'DSharp4': {
        'isSharp': true,
      },
      'E4': {
        'isSharp': false,
      },
      'F4': {
        'isSharp': false,
      },
      'FSharp4': {
        'isSharp': true,
      },
      'G4': {
        'isSharp': false,
      },
      'GSharp4': {
        'isSharp': true,
      },
    }
  },
  'piano': {
    '2': {
      'A2': {
        'isSharp': false,
      },
      'ASharp2': {
        'isSharp': true,
      },
      'B2': {
        'isSharp': false,
      },
      'C2': {
        'isSharp': false,
      },
      'CSharp2': {
        'isSharp': true,
      },
      'D2': {
        'isSharp': false,
      },
      'DSharp2': {
        'isSharp': true,
      },
      'E2': {
        'isSharp': false,
      },
      'F2': {
        'isSharp': false,
      },
      'FSharp2': {
        'isSharp': true,
      },
      'G2': {
        'isSharp': false,
      },
      'GSharp2': {
        'isSharp': true,
      },
    },
    '3': {
      'A3': {
        'isSharp': false,
      },
      'ASharp3': {
        'isSharp': true,
      },
      'B3': {
        'isSharp': false,
      },
      'C3': {
        'isSharp': false,
      },
      'CSharp3': {
        'isSharp': true,
      },
      'D3': {
        'isSharp': false,
      },
      'DSharp3': {
        'isSharp': true,
      },
      'E3': {
        'isSharp': false,
      },
      'F3': {
        'isSharp': false,
      },
      'FSharp3': {
        'isSharp': true,
      },
      'G3': {
        'isSharp': false,
      },
      'GSharp3': {
        'isSharp': true,
      },
    },
    '4': {
      'A4': {
        'isSharp': false,
      },
      'ASharp4': {
        'isSharp': true,
      },
      'B4': {
        'isSharp': false,
      },
      'C4': {
        'isSharp': false,
      },
      'CSharp4': {
        'isSharp': true,
      },
      'D4': {
        'isSharp': false,
      },
      'DSharp4': {
        'isSharp': true,
      },
      'E4': {
        'isSharp': false,
      },
      'F4': {
        'isSharp': false,
      },
      'FSharp4': {
        'isSharp': true,
      },
      'G4': {
        'isSharp': false,
      },
      'GSharp4': {
        'isSharp': true,
      },
    },
    '5': {
      'A5': {
        'isSharp': false,
      },
      'ASharp5': {
        'isSharp': true,
      },
      'B5': {
        'isSharp': false,
      },
      'C5': {
        'isSharp': false,
      },
      'CSharp5': {
        'isSharp': true,
      },
      'D5': {
        'isSharp': false,
      },
      'DSharp5': {
        'isSharp': true,
      },
      'E5': {
        'isSharp': false,
      },
      'F5': {
        'isSharp': false,
      },
      'FSharp5': {
        'isSharp': true,
      },
      'G5': {
        'isSharp': false,
      },
      'GSharp5': {
        'isSharp': true,
      },
    }
  },
  'sax': {
    '2': {
      'A2': {
        'isSharp': false,
      },
      'ASharp2': {
        'isSharp': true,
      },
      'B2': {
        'isSharp': false,
      },
      'C2': {
        'isSharp': false,
      },
      'CSharp2': {
        'isSharp': true,
      },
      'D2': {
        'isSharp': false,
      },
      'DSharp2': {
        'isSharp': true,
      },
      'E2': {
        'isSharp': false,
      },
      'F2': {
        'isSharp': false,
      },
      'FSharp2': {
        'isSharp': true,
      },
      'G2': {
        'isSharp': false,
      },
      'GSharp2': {
        'isSharp': true,
      },
    },
    '3': {
      'A3': {
        'isSharp': false,
      },
      'ASharp3': {
        'isSharp': true,
      },
      'B3': {
        'isSharp': false,
      },
      'C3': {
        'isSharp': false,
      },
      'CSharp3': {
        'isSharp': true,
      },
      'D3': {
        'isSharp': false,
      },
      'DSharp3': {
        'isSharp': true,
      },
      'E3': {
        'isSharp': false,
      },
      'F3': {
        'isSharp': false,
      },
      'FSharp3': {
        'isSharp': true,
      },
      'G3': {
        'isSharp': false,
      },
      'GSharp3': {
        'isSharp': true,
      },
    },
    '4': {
      'A4': {
        'isSharp': false,
      },
      'ASharp4': {
        'isSharp': true,
      },
      'B4': {
        'isSharp': false,
      },
      'C4': {
        'isSharp': false,
      },
      'CSharp4': {
        'isSharp': true,
      },
      'D4': {
        'isSharp': false,
      },
      'DSharp4': {
        'isSharp': true,
      },
      'E4': {
        'isSharp': false,
      },
      'F4': {
        'isSharp': false,
      },
      'FSharp4': {
        'isSharp': true,
      },
      'G4': {
        'isSharp': false,
      },
      'GSharp4': {
        'isSharp': true,
      },
    }
  }
};