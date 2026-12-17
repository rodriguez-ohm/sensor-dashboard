import { toCsv } from './csv'

describe('toCsv', () => {
  it('escapes separators, quotes and nulls', () => {
    expect(
      toCsv(
        ['a', 'b'],
        [
          ['x,y', 'say "hi"'],
          [1, null],
        ],
      ),
    ).toBe('a,b\n"x,y","say ""hi"""\n1,')
  })
})
