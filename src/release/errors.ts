/** An input file that is not a record of the kind its flag takes. cejel attest treats it as a usage error (exit 64). */
export class ReleaseInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReleaseInputError';
  }
}
