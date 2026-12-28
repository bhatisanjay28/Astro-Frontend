import { describe, expect, test } from "bun:test";
import { eventsInMonth, type GocharEvent } from "../src/lib/gochar";
import { calendarTypes, monthCounts, monthHref, periodInMonth, printHref, scopeQuery, selectedMonth } from "../src/lib/gochar-controls";
import { archiveRevision, gocharMetadata } from "../src/lib/gochar-metadata";

describe("Gochar filters and scoped links",()=>{
 test("retains a shareable anchored URL and validates all twelve months",()=>{
  const url=new URL("https://vyotish.com/hi/gochar/2027/?planet=jupiter");
  expect(monthHref(url,3)).toBe("/hi/gochar/2027/?planet=jupiter&month=3#timeline");
  expect(selectedMonth(new URLSearchParams("month=0"),1)).toBe(0);
  for(let month=1;month<=12;month++)expect(selectedMonth(new URLSearchParams("month="+month))).toBe(month);
  for(const invalid of ["-1","13","3.5","NaN","", "x"])expect(selectedMonth(new URLSearchParams("month="+invalid),1)).toBe(1);
 });
 test("counts exact IST interval overlaps",()=>{
  const event={start_utc:"2027-02-27T18:30:00Z",end_utc:"2027-03-02T18:30:00Z"} as GocharEvent;
  expect(periodInMonth(event.start_utc,event.end_utc,2027,2)).toBe(true);
  expect(periodInMonth(event.start_utc,event.end_utc,2027,3)).toBe(true);
  expect(monthCounts([event],2027)).toEqual([0,1,1,0,0,0,0,0,0,0,0,0]);
  expect(eventsInMonth([event],2027,4)).toEqual([]);
 });
 test("scopes calendar and print links to current page",()=>{
  expect(scopeQuery("planet","jupiter").toString()).toBe("scope=planet&planet=jupiter");
  expect(scopeQuery("sign","aries").toString()).toBe("scope=sign&sign=aries");
  expect(printHref("hi",2027,"sign","aries")).toBe("/hi/gochar/2027/print/?scope=sign&slug=aries");
  expect(calendarTypes).toContain("major");
 });
 test("year, planet, sign, special and archive metadata differ across both languages",()=>{
  const all=[];
  for(const lang of ["en","hi"] as const) for(const year of [2027,2028]) {
   for(const [mode,slug] of [["year",undefined],["planet","jupiter"],["sign","aries"],["sign","taurus"],["eclipses",undefined],["sade-sati",undefined]] as const){
    const metadata=gocharMetadata({mode,slug,year,lang});
    all.push(metadata.description);
    expect(metadata.title).toContain(String(year));
   }
  }
  expect(new Set(all).size).toBe(all.length);
  expect(archiveRevision([{year:2027,revision:"c"}])).toBe("2027-c");
 });
});
