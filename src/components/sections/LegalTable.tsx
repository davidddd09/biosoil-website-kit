import { has } from '@/lib/cms'
import { formatDate } from '@/lib/format'
import type { Locale } from '@/i18n/config'
import type { Homepage, LegalDocument } from '@/payload-types'

type Compliance = NonNullable<Homepage['kepatuhan']>
type Group = { name: string; role?: string | null; docs: LegalDocument[] }

/** Dokumen dikelompokkan per pemegang, sesuai urutan "Kelompok pemegang" di Beranda; pemegang lain menyusul. */
export function groupLegalDocuments(docs: LegalDocument[], groups: Compliance['kelompokPemegang']): Group[] {
  const result: Group[] = (groups ?? []).map((g) => ({ name: g.nama, role: g.peran, docs: [] }))
  for (const doc of docs) {
    let group = result.find((g) => g.name.trim() === doc.pemegang.trim())
    if (!group) {
      group = { name: doc.pemegang, docs: [] }
      result.push(group)
    }
    group.docs.push(doc)
  }
  return result.filter((g) => g.docs.length > 0)
}

const validity = (doc: LegalDocument, locale: Locale) =>
  doc.berlakuSampai ? formatDate(doc.berlakuSampai, locale) : (doc.berlakuTeks ?? '')

const GRID = 'lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,3fr)_minmax(0,2.2fr)_minmax(0,1.6fr)]'

export function LegalTable({
  data,
  docs,
  locale,
}: {
  data: Compliance
  docs: LegalDocument[]
  locale: Locale
}) {
  const groups = groupLegalDocuments(docs, data.kelompokPemegang)
  if (groups.length === 0) return null

  const columns = [data.kolomDokumen, data.kolomNomor, data.kolomPenerbit, data.kolomBerlaku]

  return (
    <div id="legalitas" className="mt-4 flex flex-col gap-2.5 lg:gap-6 lg:pt-4">
      <div className="flex flex-col gap-1 lg:flex-row lg:items-end lg:justify-between lg:gap-6">
        {has(data.legalJudul) && (
          <h3 className="font-display m-0 mb-1 text-[26px] font-normal lg:mb-0 xl:text-4xl">{data.legalJudul}</h3>
        )}
        {has(data.legalCatatan) && (
          <p className="text-muted-2 order-last m-0 hidden text-sm lg:block">{data.legalCatatan}</p>
        )}
      </div>

      {groups.map((group) => (
        <div
          key={group.name}
          className="mt-2.5 flex flex-col gap-2.5 lg:mt-0 lg:gap-0 lg:overflow-hidden lg:rounded-[6px] lg:border lg:border-[#D6CCB8] lg:bg-paper lg:text-[15px]"
        >
          <div className="bg-forest-900 text-ivory flex flex-col gap-1 rounded-[6px] px-4 py-3.5 lg:flex-row lg:items-baseline lg:justify-between lg:gap-4 lg:rounded-none lg:px-6 lg:py-5">
            <span className="font-display text-lg lg:text-[22px]">{group.name}</span>
            {has(group.role) && (
              <span className="text-leaf text-[11px] font-semibold tracking-[0.12em] uppercase lg:text-xs">{group.role}</span>
            )}
          </div>

          {/* Tabel (desktop) / kartu (mobile) dari markup yang sama. */}
          <table role="table" className="block w-full border-collapse lg:table">
            <thead role="rowgroup" className="sr-only lg:not-sr-only lg:table-header-group">
              <tr role="row" className={`bg-sand-2 text-ink-2 ${GRID}`}>
                {columns.map((label, i) => (
                  <th
                    key={i}
                    scope="col"
                    role="columnheader"
                    className="px-5 py-3 text-left text-xs font-semibold tracking-[0.1em] uppercase"
                  >
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody role="rowgroup" className="flex flex-col gap-2.5 lg:table-row-group">
              {group.docs.map((doc) => {
                const valid = validity(doc, locale)
                return (
                  <tr
                    key={doc.id}
                    role="row"
                    className={`bg-paper flex flex-col gap-1.5 rounded-[6px] border border-[#D6CCB8] px-4 py-3.5 lg:gap-0 lg:rounded-none lg:border-0 lg:border-t lg:border-line-2 lg:p-0 ${GRID}`}
                  >
                    <th scope="row" role="rowheader" className="text-left text-[15px] leading-[1.4] font-semibold lg:px-5 lg:py-4 lg:leading-normal">
                      {doc.dokumen}
                    </th>
                    <td role="cell" className="text-ink text-[13px] leading-[1.55] whitespace-pre-line tabular-nums lg:px-5 lg:py-4 lg:text-[15px] lg:leading-normal">
                      {doc.nomor}
                    </td>
                    <td role="cell" className="text-muted text-xs lg:text-ink-2 lg:px-5 lg:py-4 lg:text-[15px] lg:leading-normal">
                      {doc.penerbit}
                    </td>
                    <td role="cell" className="text-muted-2 text-xs lg:px-5 lg:py-4 lg:text-[15px] lg:leading-normal">
                      {has(valid) && (
                        <>
                          <span className="lg:hidden">{data.kolomBerlaku}: </span>
                          {valid}
                        </>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      ))}

      {has(data.legalCatatan) && <p className="text-muted-2 m-0 text-xs lg:hidden">{data.legalCatatan}</p>}
    </div>
  )
}
