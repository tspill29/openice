// The work queue: every place in the US and Canada worth checking for public outdoor ice.
//
// This is a LIST OF PLACES TO GO LOOK, not data about rinks. That distinction
// matters. A rink only enters the dataset with a published source behind it
// (AGENTS.md rule 1); a target is just a note to open a parks department's page
// and see what is there. So this list may be assembled from general knowledge,
// and being wrong about a place costs an hour, not a false record.
//
// Status is NOT stored here. It is computed in scripts/targets.mjs from what is
// actually in data/rinks/, so the queue cannot drift from the dataset. The only
// hand-maintained state is CLOSED below: places checked that turned out to have
// no public outdoor ice, which otherwise would be revisited forever.

/**
 * Canadian province and territory codes. None collides with a US state code, so
 * PLACES, CLOSED and PARTIAL keep bare two-letter keys and this set is what says
 * which country a key belongs to.
 */
export const PROVINCES = new Set(['AB', 'BC', 'MB', 'NB', 'NL', 'NS', 'NT', 'NU', 'ON', 'PE', 'QC', 'SK', 'YT']);

/** Country code for a PLACES key. */
export const countryOf = (region) => (PROVINCES.has(region) ? 'CA' : 'US');

/**
 * Northern-tier states, plus the ones already underway, then Canada.
 *
 * A place is matched to the dataset on the rink's `city`, spelled exactly as it
 * is here — so Québec municipalities keep their accents ('Montréal'), and every
 * Toronto rink says 'Toronto' rather than a former borough.
 */
export const PLACES = {
  AK: ['Anchorage', 'Fairbanks', 'Juneau', 'Wasilla', 'Palmer', 'Soldotna', 'Kenai', 'Homer', 'Sitka', 'Eagle River'],
  CO: [
    'Denver', 'Colorado Springs', 'Boulder', 'Fort Collins', 'Aurora', 'Lakewood', 'Longmont', 'Loveland',
    'Durango', 'Steamboat Springs', 'Breckenridge', 'Frisco', 'Leadville', 'Grand Lake', 'Buena Vista',
    'Salida', 'Gunnison', 'Vail', 'Aspen', 'Telluride', 'Crested Butte', 'Evergreen', 'Parker', 'Louisville',
    'Silverthorne', 'Dillon', 'Keystone', 'Winter Park', 'Estes Park', 'Woodland Park', 'Alamosa',
    'Silverton', 'Lake City', 'Glenwood Springs', 'Pagosa Springs', 'Idaho Springs', 'Nederland',
    'Mountain Village', 'Snowmass Village', 'Avon', 'Fort Morgan', 'Greeley', 'Montrose', 'Cañon City',
  ],
  CT: ['Hartford', 'New Haven', 'Bridgeport', 'Stamford', 'Waterbury', 'West Hartford', 'Greenwich', 'Norwalk', 'Danbury', 'Simsbury', 'Litchfield', 'New Britain'],
  IA: ['Des Moines', 'Cedar Rapids', 'Davenport', 'Iowa City', 'Waterloo', 'Dubuque', 'Ames', 'Sioux City', 'Council Bluffs', 'Mason City', 'Cedar Falls', 'Marion'],
  ID: ['Boise', 'Meridian', 'Idaho Falls', 'Pocatello', 'Coeur d’Alene', 'Sun Valley', 'McCall', 'Moscow', 'Twin Falls', 'Sandpoint', 'Hailey', 'Rexburg'],
  IL: ['Chicago', 'Naperville', 'Rockford', 'Evanston', 'Peoria', 'Champaign', 'Springfield', 'Aurora', 'Schaumburg', 'Arlington Heights', 'Oak Park', 'Glencoe', 'Rosemont', 'Wilmette', 'Highland Park', 'Skokie'],
  IN: ['Indianapolis', 'Fort Wayne', 'South Bend', 'Evansville', 'Carmel', 'Fishers', 'Bloomington', 'Valparaiso', 'Elkhart', 'Hammond', 'Michigan City', 'Lafayette'],
  MA: ['Boston', 'Worcester', 'Springfield', 'Cambridge', 'Somerville', 'Brookline', 'Lowell', 'Newton', 'Framingham', 'Pittsfield', 'Quincy', 'Medford', 'Arlington', 'Northampton'],
  ME: ['Portland', 'Lewiston', 'Bangor', 'Augusta', 'Brunswick', 'Camden', 'Scarborough', 'Kennebunk', 'Presque Isle', 'Rangeley', 'Bath', 'Waterville', 'Orono', 'Carrabassett Valley'],
  MI: [
    'Detroit', 'Grand Rapids', 'Ann Arbor', 'Lansing', 'Traverse City', 'Marquette', 'Kalamazoo', 'Flint',
    'Midland', 'Houghton', 'Petoskey', 'Royal Oak', 'Sterling Heights', 'Harrison Township', 'Rochester',
    'Farmington', 'Dearborn', 'Livonia', 'Saginaw', 'Escanaba', 'Sault Ste. Marie', 'Holland',
  ],
  MN: [
    'Minneapolis', 'Saint Paul', 'Duluth', 'Rochester', 'Bloomington', 'St. Cloud', 'Edina', 'Eagan',
    'Woodbury', 'Plymouth', 'Maple Grove', 'Brooklyn Park', 'Burnsville', 'Minnetonka', 'Hopkins',
    'Roseville', 'White Bear Lake', 'Moorhead', 'Hibbing', 'Warroad', 'Eveleth', 'Bemidji', 'Mankato',
    'Winona', 'Grand Rapids', 'Stillwater', 'Shoreview', 'Apple Valley', 'Blaine', 'Richfield',
  ],
  MT: ['Billings', 'Missoula', 'Great Falls', 'Bozeman', 'Butte', 'Helena', 'Kalispell', 'Whitefish', 'Havre', 'Anaconda', 'Columbia Falls', 'Livingston'],
  ND: ['Bismarck', 'Fargo', 'Grand Forks', 'Minot', 'West Fargo', 'Williston', 'Dickinson', 'Jamestown', 'Devils Lake', 'Mandan'],
  NE: ['Omaha', 'Lincoln', 'Bellevue', 'Grand Island', 'Kearney', 'Norfolk', 'Hastings', 'North Platte', 'Columbus', 'Scottsbluff'],
  NH: ['Manchester', 'Nashua', 'Concord', 'Keene', 'Portsmouth', 'Dover', 'Laconia', 'North Conway', 'Hanover', 'Berlin', 'Jackson', 'Lebanon'],
  NJ: ['Newark', 'Jersey City', 'Princeton', 'Morristown', 'Hoboken', 'Montclair', 'Toms River', 'Cherry Hill', 'Paramus', 'Summit', 'Mahwah', 'Ridgewood'],
  NY: [
    'Buffalo', 'Rochester', 'Syracuse', 'Albany', 'New York', 'Lake Placid', 'Saranac Lake', 'Potsdam',
    'Watertown', 'Utica', 'Ithaca', 'Plattsburgh', 'Binghamton', 'Schenectady', 'Oswego', 'Canton',
    'Niagara Falls', 'Yonkers', 'White Plains', 'Lake George',
  ],
  OH: ['Cleveland', 'Columbus', 'Cincinnati', 'Toledo', 'Akron', 'Dayton', 'Youngstown', 'Kent', 'Cuyahoga Falls', 'Lakewood', 'Shaker Heights', 'Sylvania'],
  OR: ['Portland', 'Eugene', 'Salem', 'Bend', 'Medford', 'Hood River', 'Corvallis', 'Klamath Falls', 'Ashland', 'Sunriver', 'La Grande', 'Baker City'],
  PA: ['Philadelphia', 'Pittsburgh', 'Erie', 'Scranton', 'Allentown', 'State College', 'Bethlehem', 'Wilkes-Barre', 'Harrisburg', 'Altoona', 'Johnstown', 'Meadville'],
  RI: ['Providence', 'Warwick', 'Cranston', 'Pawtucket', 'Newport', 'Woonsocket', 'South Kingstown', 'Smithfield'],
  SD: ['Sioux Falls', 'Rapid City', 'Aberdeen', 'Brookings', 'Watertown', 'Huron', 'Mitchell', 'Pierre', 'Yankton', 'Spearfish'],
  UT: ['Salt Lake City', 'Provo', 'Ogden', 'Park City', 'West Valley City', 'Logan', 'Sandy', 'Orem', 'Heber City', 'Midway'],
  VT: ['Burlington', 'South Burlington', 'Rutland', 'Montpelier', 'Barre', 'Stowe', 'Middlebury', 'St. Johnsbury', 'Fairlee', 'North Hero', 'Brattleboro', 'Waitsfield'],
  WA: ['Seattle', 'Spokane', 'Tacoma', 'Bellingham', 'Wenatchee', 'Leavenworth', 'Yakima', 'Olympia', 'Everett', 'Spokane Valley', 'Walla Walla', 'Pullman'],
  WI: [
    'Madison', 'Milwaukee', 'Green Bay', 'Appleton', 'Eau Claire', 'La Crosse', 'Wausau', 'Oshkosh',
    'Kenosha', 'Racine', 'Sheboygan', 'Superior', 'Stevens Point', 'Janesville', 'Waukesha', 'Fond du Lac',
    'Rhinelander', 'Hayward', 'Middleton', 'Sun Prairie',
  ],
  WY: ['Cheyenne', 'Casper', 'Laramie', 'Gillette', 'Rock Springs', 'Sheridan', 'Jackson', 'Cody', 'Riverton', 'Green River'],

  // Canada, added 2026-11-24. Roughly most populous first, because untouched
  // regions are taken in list order.
  ON: [
    'Toronto', 'Ottawa', 'Mississauga', 'Brampton', 'Hamilton', 'London', 'Markham', 'Vaughan', 'Kitchener',
    'Waterloo', 'Cambridge', 'Guelph', 'Windsor', 'Oakville', 'Burlington', 'Richmond Hill', 'Barrie',
    'Kingston', 'Greater Sudbury', 'Thunder Bay', 'Sault Ste. Marie', 'North Bay', 'Timmins', 'Peterborough',
    'Oshawa', 'Whitby', 'Ajax', 'St. Catharines', 'Niagara Falls', 'Brantford', 'Cornwall', 'Belleville',
    'Huntsville', 'Collingwood', 'Kenora', 'Milton',
  ],
  QC: [
    'Montréal', 'Québec', 'Laval', 'Gatineau', 'Longueuil', 'Sherbrooke', 'Saguenay', 'Lévis',
    'Trois-Rivières', 'Terrebonne', 'Brossard', 'Repentigny', 'Drummondville', 'Saint-Jérôme', 'Granby',
    'Blainville', 'Saint-Hyacinthe', 'Rimouski', 'Victoriaville', 'Rouyn-Noranda', 'Val-d’Or',
    'Mont-Tremblant', 'Magog', 'Westmount', 'Pointe-Claire', 'Sept-Îles',
  ],
  BC: [
    'Vancouver', 'Burnaby', 'Kelowna', 'Prince George', 'Kamloops', 'Vernon', 'Penticton', 'Cranbrook',
    'Nelson', 'Whistler', 'Revelstoke', 'Fernie', 'Invermere', 'Golden', 'Fort St. John', 'Dawson Creek',
    'Smithers', 'Quesnel', 'Williams Lake', 'Rossland',
  ],
  AB: [
    'Calgary', 'Edmonton', 'Red Deer', 'Lethbridge', 'St. Albert', 'Medicine Hat', 'Grande Prairie',
    'Airdrie', 'Sherwood Park', 'Spruce Grove', 'Fort McMurray', 'Leduc', 'Okotoks', 'Cochrane', 'Canmore',
    'Banff', 'Lake Louise', 'Jasper', 'Camrose', 'Chestermere', 'Fort Saskatchewan',
  ],
  MB: ['Winnipeg', 'Brandon', 'Steinbach', 'Portage la Prairie', 'Winkler', 'Selkirk', 'Morden', 'Thompson', 'Dauphin', 'Flin Flon', 'The Pas', 'Gimli'],
  SK: ['Saskatoon', 'Regina', 'Prince Albert', 'Moose Jaw', 'Swift Current', 'Yorkton', 'North Battleford', 'Warman', 'Martensville', 'Estevan', 'Weyburn', 'Humboldt'],
  NS: ['Halifax', 'Sydney', 'Truro', 'New Glasgow', 'Kentville', 'Wolfville', 'Bridgewater', 'Amherst', 'Antigonish', 'Yarmouth'],
  NB: ['Moncton', 'Saint John', 'Fredericton', 'Dieppe', 'Riverview', 'Miramichi', 'Edmundston', 'Bathurst', 'Campbellton', 'Quispamsis', 'Sackville'],
  NL: ['St. John’s', 'Mount Pearl', 'Conception Bay South', 'Paradise', 'Corner Brook', 'Gander', 'Grand Falls-Windsor', 'Happy Valley-Goose Bay', 'Labrador City', 'Torbay'],
  PE: ['Charlottetown', 'Summerside', 'Stratford', 'Cornwall', 'Montague', 'Kensington'],
  YT: ['Whitehorse', 'Dawson City', 'Watson Lake', 'Haines Junction'],
  NT: ['Yellowknife', 'Hay River', 'Inuvik', 'Fort Smith'],
  NU: ['Iqaluit', 'Rankin Inlet', 'Cambridge Bay'],
};

/**
 * Checked, and there is no public outdoor ice to add. Without this the queue
 * would offer the same dead ends forever. Each needs a reason — "I looked and
 * found nothing" is a finding and should be written down like one.
 *
 * Format: 'REGION/Place': 'why, and what was checked'.
 */
export const CLOSED = {
  'MB/Gimli':
    'Checked 2026-11-25. The Rural Municipality of Gimli’s home, Winter Parks (gimli.ca/p/winter-paks), Parks, Weekly Activities, Recreation Centre and March 2026 recreation campus master plan pages name no outdoor rink; winter offerings are the Loni Beach toboggan hill and Camp Morton ski trails, and skating is indoors at the arena. Recheck if the municipality posts an outdoor rink.',
  'CO/Buena Vista':
    'Checked 2026-11-23. The town recreation site (buenavistarec.com) returns no results for "skating" and nothing on ice or a rink for "ice"; its McPhelemy Park page mentions a pond only for summer paddling. No town rink found. A Chaffee County rink campaign (bluebird-lizard-9zxh.squarespace.com, undated) is a proposal, not a rink. Recheck if a county rink opens.',
  'CO/Salida':
    'Checked 2026-11-23. The City of Salida Parks and Parks & Recreation pages (cityofsalida.com/parks, /parksrec) name no rink, ice or skating; the only "skate" facility is the skatepark. The Chaffee County Amateur Hockey Association rink at Centennial Park appears only in 2021 council attachments and Gazette stories, and its open skate is listed (Salida Chamber calendar, through Mar. 2025) at the Chaffee County Fairgrounds North Building in Poncha Springs, which is indoors and another town. Recheck if CCAHA opens the Salida sheet.',
  'CO/Fort Morgan':
    'Checked 2026-11-23. A cityoffortmorgan.com site search for "ice skating" (91 hits) returns parks, a skatepark and a sidewalk-snow FAQ, but no rink or ice skating. No outdoor ice found. Recreation Department 970-542-3921.',
  'CO/Greeley':
    'Checked 2026-11-23. The city’s only rink is the Greeley Ice Haus (900 8th Ave.; greeleyco.gov Greeley Ice Haus page), an indoor ice arena. A city recreation news item mentions synthetic ice on a patio for an event, which is not ice. No outdoor rink found.',
  'CO/Montrose':
    'Checked 2026-11-23. The Montrose Recreation District facilities page (montroserec.specialdistrict.org/facilities) lists the Community Rec Center, Flex Rec and field house with no ice rink; a Change.org petition asks the city to build one. No outdoor ice found.',
  'CO/Boulder':
    'Checked 2026-11-23. No City of Boulder Parks & Recreation page found lists outdoor ice, and a bouldercolorado.gov search for "ice skating" returned no results. The downtown rink (Winterskate, 13th St. at One Boulder Plaza / Teahouse Plaza) is marked "now closed and will not reopen" by Uncover Colorado. The CU Boulder rink is indoor and members-only. Louisville Old Town Skate and the Longmont rinks are in other cities. Recheck if a downtown rink is announced.',
  'CO/Cañon City':
    'Checked 2026-11-23. The city runs no recreation programs and its Parks Division page (canoncity.gov/348/Parks-Division) mentions no ice or skating. The Cañon City Area Recreation and Park District facilities page (ccrec.org/facilities: Ash Street, Riverwalk, Harrison, John Griffin, Rouse and Pathfinder parks) and home page list no rink; a district director’s letter in the 2024 activity guide calls a sheet of ice an early plan that never happened. Search found no outdoor rink. The 2026-27 Winter/Spring Activity Guide (pagesuite flipbook) was not read as text.',
  'IL/Peoria':
    'Checked 2026-11-22. The Peoria Park District Hockey & Skating page (peoriaparks.org/programs/hockey-skating/) lists only Owens Ice Center (1019 W. Lake Ave.), two indoor NHL sheets. The downtown PNC Winterfest outdoor rink by City Hall turns up only in 2015-2017 coverage; nothing current was found. Nothing to add.',
  'IL/Champaign':
    'Checked 2026-11-22. A search of champaignparks.org for "ice skating" returns no results. The University of Illinois Ice Arena (406 E. Armory Ave.) is indoor, and its own page calls it the only ice arena in Champaign-Urbana. Nothing to add.',
  'AK/Sitka':
    'Checked 2026-11-22. The City and Borough of Sitka Parks & Recreation page (cityofsitka.com/Government/City-Departments/Parks-Recreation) lists its parks and fields (Moller, Kimsham, Vilandre, Crescent, Pioneer, Swan Lake Peninsula, Whale Park, Turnaround Skate Park), the school buildings it rents and Blatchley Pool; none is an outdoor rink and the page does not mention ice skating. Nothing to add.',
  'AK/Juneau':
    'Checked 2026-11-22. The City and Borough of Juneau Parks & Recreation "Ice Skating" menu item points to Treadwell Arena, which is indoor, and the Facilities page (juneau.org/parks-recreation/facilities) lists no other ice. A juneau.org search for "outdoor skating" returns no results. Skating on Mendenhall Lake and other natural water is not maintained by the city, so nothing was added.',
  'ND/Williston':
    'Checked 2026-11-22. The Williston Parks & Recreation District site (wpdis.specialdistrict.org) lists no outdoor rink or warming house: the homepage, Parks page, and the Spring Lake, Recreation and Railroad park pages mention no skating. Public ice is indoor, in the Pete Conlin Arena at the Raymond Family Community Center (1002 11th St W). The Evolution Sports Complex (three sheets) is an indoor build, under construction since July 27, 2026, projected to open summer 2028.',
  'SD/Pierre':
    'Checked 2026-11-22. A search of cityofpierre.org for skating, ice rink, outdoor rink and warming house finds no outdoor rink: only the PAYSA indoor rink (1610 N. Lowell Ave.) in the recreation directory and a 2013 park board item about outdoor ice. The Griffin Park page lists no rink. The Fort Pierre Expo Center rinks are indoor; visitor guides mention only skating on ponds when conditions allow.',
  'SD/Watertown':
    'Checked 2026-11-22. The city 2026-27 Programs catalog (watertownsd.gov/DocumentCenter/View/2254) lists only Prairie Lakes Ice Arena, which is indoor, and a site search for "ice rink" finds no outdoor rink. Earlier (2026-11-21): the Parks & Athletic Complexes and Recreation Programs & Facilities pages list none; a Casey Park rink appears only in a 2015 news story.',
  'OH/Youngstown':
    'Checked 2026-11-22. The only outdoor skating found is the City of Youngstown Parks and Recreation rink at Northside Pool (2160 Belmont Ave.), and Mahoning Matters (Dec. 20, 2025) says it is a synthetic rink donated by the JCC — not ice. The JCC Winter Campus rink is the same synthetic surface. Deep Freeze Ice Arena (360 McClurg Rd.) is indoor, and the Southern Park Mall rink is in Boardman and only in 2022 coverage. No city page for 2026-27 found.',
  'OH/Kent':
    'Checked 2026-11-22. Kent Skates, the free downtown rink on E. Erie St., closed for good after the 2022-23 season (Kent Stater, Nov. 27, 2024: no plans to bring it back, citing cost). kent.edu/kentskates now 404s. The Kent State Ice Arena (650 Loop Rd.) is indoor. Kent Parks and Recreation lists only a youth ice hockey clinic.',
  'OH/Lakewood':
    'Checked 2026-11-22. The city Recreation page (lakewoodoh.gov/recreation) names one ice facility, Winterhurst Ice Arena (14740 Lakewood Heights Blvd.), a city-owned arena operated by Lakewood City Ice. Lakewood Park’s skatepark is wheeled. A lakewoodoh.gov search for "ice skating" found only snow-removal pages. No outdoor ice found.',
  'OH/Shaker Heights':
    'Checked 2026-11-22. The Thornton Park pages (shakerheightsoh.gov/154, /283) list a year-round ice arena and, for outdoor winter use, only the sledding hill. No outdoor rink or pond skating is listed.',
  'OH/Sylvania':
    'Checked 2026-11-22. The City of Sylvania recreation page lists Tam-O-Shanter’s two NHL-sized ice arenas (indoor) and no outdoor ice. Tam-O-Shanter also runs the Ottawa Park Outdoor Rink, but that is at 2015 Parkside Dr. in Toledo; it was added under Toledo.',
  'MI/Dearborn':
    'Checked 2026-11-22. The city’s ice is the Dearborn Ice Skating Center (14900 Ford Rd., dearborn.gov/explore/parksandrec/disc), a year-round arena with two NHL-size sheets and 1,500 seats; the page names no outdoor ice. The Dec. 2, 2025 downtown holiday release (Peace Park East) is an ice-sculpture walk, not skating. No city page or search result names an outdoor rink or pond. City: 311 / 313-943-2150.',
  'MI/Sault Ste. Marie':
    'Checked 2026-11-23. The city Parks & Recreation pages (saultcity.com/parksrec) list two ice venues, the Pullar Community Building and Kaines Rink (1001 E. Easterday Ave.); the Kaines page offers ice rental only, with no skate rental, and never says outdoor, and the Parks and Trails and Playgrounds & Recreation pages name no rink, pond or skating. Most "Sault outdoor rink" results are Sault Ste. Marie, Ontario. Ask the city (906-632-5700) whether Kaines is open-air.',
  'MI/Kalamazoo':
    'Checked 2026-11-22. No City of Kalamazoo page lists outdoor ice. Arcadia Creek Festival Place, the downtown plaza, is fenced and closed to the public for a renovation starting after Labor Day 2026 (city news release, Mar. 9, 2026). The BIGGBY COFFEE Ice Cube (5076 Sports Dr.) and Lawson Ice Arena are indoor. Discover Kalamazoo’s ice-skating pages now 404, and kalamazoocity.org site search returned its 404 page. The Millennium Park rink is in Portage, a different city. Call 311 / 269-337-8000 to confirm.',
  'MA/Lowell':
    'Checked 2026-11-22. The DCR rink list (mass.gov/ice-skating/locations) has one Lowell entry, the John J. Janas Memorial Rink (382 Douglas Rd.), a DCR rink with a party room and skate rentals generally known to be enclosed; its page does not say outdoor. Lowell Recreation (lowellma.myrec.com) lists no skating, and the Jan. 28, 2026 Board of Parks minutes mention only a deck-hockey rink at Highland Park. No city outdoor ice or pond page found. Recreation: 978-674-4175.',
  'MA/Framingham':
    'Checked 2026-11-22. The city’s ice is Loring Arena (165 Fountain St., framinghamma.gov/678), which the city facilities page (/964) lists as its indoor skating arena. The Winter Passive Recreation page (/3215) lists Farm Pond Park for skiing and snowshoeing, not skating, and the Recreation page (/1051) and Choose Framingham’s Playing page name no outdoor ice. The Framingham State rink at the Warren Conference Center is in Ashland.',
  'MA/Arlington':
    'Checked 2026-11-22. Arlington Recreation’s facility list (arlingtonma.myrec.com/info/facilities) has one ice venue, the Ed Burns Arena & Ice Skating Rink (422 Summer St.), the town’s indoor rink; Reservoir Beach and Spy Pond Field are listed for summer and field use only. No town page lists outdoor ice, and town fire and police statements in past winters say the town never declares pond ice safe. arlingtonma.gov/departments/recreation returned 403. Recreation: 781-316-3880.',
  'MA/Somerville':
    'Checked 2026-11-22. The city’s two rinks sit side by side at 570 Somerville Ave. The Mar. 20, 2025 city announcement converts Founders Rink to a multi-purpose gym floor and describes the pair as indoor, weather-protected space; Veterans Memorial Rink next door is a DCR rink run by FMC Ice Sports. No city page lists outdoor ice or pond skating.',
  'MA/Medford':
    'Checked 2026-11-22. Medford Recreation’s facility list (medfordma.myrec.com/info/facilities) has 45 facilities and one ice venue, the LoConte rink (97 Locust St.), a full-size hockey arena with locker rooms leased from DCR, public skating October–March. Wright’s Pond is summer swimming only. The city Recreation and Parks and Playgrounds pages list no skating, and DCR’s 2026–27 schedule shows no outdoor rink in Medford.',
  'IN/Bloomington':
    'Checked 2026-11-22. The city ice page (bloomington.in.gov/ice, updated Nov. 5, 2026) covers only the Frank Southern Ice Arena (2100 S. Henderson St.), which city history pages say was enclosed in 1987 and is now a seasonal indoor arena. No pond or outdoor rink is listed. The recreation skating page (bloomington.in.gov/recreation/sports/skating) returned 403 and was not read.',
  'IN/Michigan City':
    'Checked 2026-11-22. The Parks & Recreation pages (michigancityin.gov/city-departments/parks-recreation, parks.michigancityin.gov, its Washington Park page) list no ice, and a parks-site search for "ice skating" returns only the skate park. The free community rink at 5th and Pine appears only in a parks department release on greatnews.life last updated Jan. 8, 2015, so it was not added.',
  'IN/Lafayette':
    'Checked 2026-11-22. The Parks & Recreation, Parks & Trails, Columbian Park and Riverfront Parks pages (lafayette.in.gov/3525, /408, /447, /444) list no ice rink or skating, and the city site search for "ice skating" returned no results. The Visit Lafayette-West Lafayette homepage (homeofpurdue.com, read in part) listed no rink.',
  'NH/North Conway':
    'Checked 2026-11-22. The town rink is Schouler Park (2806 White Mountain Hwy). Conway selectmen decided in Sept. 2025 there would be no rink there that winter, citing warm winters, staffing and an insurance rule that it be staffed when open (Conway Daily Sun, Sept. 22, 2025); the tourism site northconwaynh.com still says "Temporarily closed this season". The town MyRec facility page (conwaynh.myrec.com, FacilityID=14699) still describes a winter rink but is undated and stale. The town runs no other outdoor ice; Ham Arena is indoor. Recheck if the town announces a reopening.',
  'NH/Dover':
    'Checked 2026-11-22. The Recreation pages (dover.nh.gov/government/city-operations/recreation and /arena) list one ice facility, the Dover Ice Arena (110 Portland Ave.), a year-round indoor twin-sheet arena with public skate. No outdoor rink is listed. A dover.nh.gov search for outdoor skating found only master-plan ideas (a temporary rink at Guppey Park, Willand Pond in the 2000 plan), nothing the city runs.',
  'ID/Moscow':
    'Checked 2026-11-22. The City of Moscow homepage and Recreation page (ci.moscow.id.us/1081/Recreation) list the Hamilton Indoor Recreation Center and field schedules, with no ice rink or skating. The only ice found is the Palouse Ice Rink, which tourism and county listings (not read in full) describe as indoor and a roller rink in summer.',
  'ID/Twin Falls':
    'Checked 2026-11-22. The Parks and Recreation pages (tfid.org/486, tfid.org/182/Parks-and-Facilities) list no ice rink or skating. The downtown City Hall Commons rink ran only a couple of seasons around 2018–22, per local radio, and radio reports say the city donated its rink equipment to Rupert.',
  'ID/Rexburg':
    'Checked 2026-11-22. The city’s rink is The Neutral Zone at Riverside Park, which the city’s Feb. 3, 2026 release (rexburgid.gov/article/2678676) calls an indoor rink; the seasonal page’s "new ice skating rink at Riverside Park" is the same one. The current Teton Lakes Winter Park page (rexburgid.gov/o/parksrecreation/page/teton-lakes-winter-park/) lists cross-country skiing, sledding and ski rentals and no longer mentions an ice rink; the old rexburg.org page that did now 404s.',
  'WY/Sheridan':
    'Checked 2026-11-22. The Sheridan Recreation District’s 2026/27 Winter Program Guide (sheridanrecreation.com/files/c6940b797, read in full as text) lists skiing, running and indoor programs and no ice rink or skating; its Thorne-Rider Park and Facilities pages list no rink either. The "West Thorne-Rider Ice Rink" appears only in a 2014 visitor listing. The town’s ice is Whitney Rink at the M&M’s Center, indoor, already covered.',
  'MA/Springfield':
    'Checked 2026-11-21. The Parks & Recreation page (springfield-ma.gov/park) lists one city ice facility, Cyr Arena in Forest Park (200 Trafton Rd.), an indoor arena with locker rooms whose public skating began Oct. 11, 2026. No outdoor ice is listed.',
  'WY/Cheyenne':
    'Checked 2026-11-21. The city’s ice is the Cheyenne Ice and Events Center (1530 W. Lincolnway), indoor; its pages (cheyennerec.org/cheyenne-ice-events-center, cheyenneiceandevents.com/skating) say only that skating runs October through March when ice is in. Visit Cheyenne’s City Parks page mentions Lions Park and Sloan’s Lake for boating and fishing, not skating. Travel Wyoming names Cheyenne only for indoor ice.',
  'WY/Laramie':
    'Checked 2026-11-21. The city Park Listings page (cityoflaramie.org/144) lists 20 parks with no ice, and Visit Laramie (Jan. 30, 2026) calls the Laramie Ice and Event Center (3510 Garfield St.) an indoor rink. Travel Wyoming names Laramie only for indoor ice.',
  'WY/Cody':
    'Checked 2026-11-21. A codywy.gov site search for "ice skating" returns snow-plan documents and parks with no ice (Mentock Park has a skateboard park); the city ice is the indoor Victor J. Riley Arena. The outdoor Homesteader Park rink that Cody tourism lists is in Powell (503 Homesteader Ct., Powell Recreation District), not Cody; powellrec.com has no rink page and cityofpowell.com search finds nothing, so it was not added.',
  'WY/Rock Springs':
    'Checked 2026-11-21. The city Family Recreation Center page (rswy.net) describes a full-size indoor ice arena (3900 Sweetwater Dr.), open August to April. The city park finder lists about 30 parks with no skating; Blairtown Park has a sledding hill. Travel Wyoming names Rock Springs only for indoor ice.',
  'WA/Tacoma':
    'Checked 2026-11-21. The only current Tacoma ice found is Pierce County\'s Sprinker Recreation Center, an indoor arena (ice bumper cars, Enchanted Ice exhibition Dec. 5, 2026). The outdoor Frozen Fountain at Point Ruston and CHI Franciscan Polar Plaza downtown appear only in 2019 and undated listings, with nothing current. No operator page listing outdoor ice was found (none was read).',
  'WA/Bellingham':
    'Checked 2026-11-21. Search results put Bellingham\'s only ice at the Bellingham Sportsplex (indoor, Civic Field Way). City of Bellingham Parks (cob.org) events found are open roller skating at Depot Market Square, not ice. No outdoor ice found; no operator page was read.',
  'WA/Wenatchee':
    'Checked 2026-11-21. The only Wenatchee ice found is at the Town Toyota Center (1300 Walla Walla Ave.): its arena and the Weinstein Beverage Community Rink, which listings describe as open all year and part of the center. towntoyotacenter.com/public-skate loaded with no text, so nothing confirms the community rink is outdoor. No city park with outdoor ice was found.',
  'WA/Leavenworth':
    'Checked 2026-11-21. Search found no outdoor ice in Leavenworth. leavenworth.org winter listings show Winter Karneval ice carvings at Front Street Park, not skating; the Festhalle has roller skating nights; the Leavenworth Winter Sports Club Community Winter Festival was cancelled for 2026. No operator page listing a rink was found (none was read).',
  'WA/Yakima':
    'Checked 2026-11-22. A yakimawa.gov site search for "ice skating" showed no results page with rinks, and searches found no city park with outdoor ice. The Yakima Ice Rink (1700 E. Beech St.) is a volunteer-run indoor rink, and the Valley Mall Winter Wonderland rink in Union Gap is synthetic Glice, per a Visit Yakima listing of Jan. 2026 seen in search (not read), and has reportedly moved inside. No outdoor ice found.',
  'WA/Spokane Valley':
    'Checked 2026-11-22. The city Visit a Park page (spokanevalleywa.gov/165) lists 23 parks and properties, with splash pads, pools and a playground but no ice, and a spokanevalleywa.gov site search for "ice skating" returns no results. The nearest outdoor ice is Spokane’s Numerica Skate Ribbon, already in the dataset.',
  'WA/Walla Walla':
    'Checked 2026-11-22. The city Parks and Recreation page (wallawallawa.gov/government/parks-and-recreation) lists 15 parks, a golf course, an aviary, a pool and trails, and no ice; the city site search URL returned 404. The only local ice found is the Ice Chalet, described in a 2013 Whitman Wire story (not read) as the only rink within 40 miles, not confirmed outdoor. A synthetic-ice rink proposed in Waitsburg was tabled in 2025.',
  'WA/Pullman':
    'Checked 2026-11-22. pullman-wa.gov site search returned 404, and the WSU University Recreation local-resources page mentions no skating. Searches found no outdoor ice in Pullman; the nearest rink is the indoor Palouse Ice Rink in Moscow, Idaho.',
  'VT/Rutland':
    'Checked 2026-11-21. Rutland Recreation and Parks (rutlandcity.org/departments/recreation-department, rutland-recreation.squarespace.com and its Parks & Facilities page) lists only Giorgetti Arena (2 Oak Street Ext.), an indoor ice arena open November through February. White Memorial Park lists a pool, tennis and basketball courts, no rink. A "Rutland rink" news item found in search is from The Landmark, a Massachusetts paper.',
  'UT/Provo':
    'Checked 2026-11-21. The only ice on Provo City pages found (provo.gov, provo.org) is Peaks Ice Arena, 100 N. Seven Peaks Blvd., two indoor sheets. provo.gov returned 403 to a direct fetch, so no parks page was read beyond search listings. Outdoor skating in Provo turned up only as history (a 1930s North Park rink marker, an old Utah Lake State Park newspaper item).',
  'UT/Sandy':
    'Checked 2026-11-22. sandy.utah.gov special-events and activity pages list a skate park but no ice. The only Sandy ice found is the Utah Mammoth practice facility (10450 S. State St.), indoor, per search listings. "The Rink at South Towne", an outdoor mall rink, appears only in a 2015-16 Sandy Journal event listing (403 to a fetch). No outdoor ice found.',
  'UT/Orem':
    'Checked 2026-11-22. An orem.gov site search for "ice rink" returns only unrelated pages (landlord licensing, water), and searches found no Orem park with outdoor ice. Nearest ice is Provo’s indoor Peaks Ice Arena; nearest outdoor is Midway.',
  'UT/Heber City':
    'Checked 2026-11-22. The heberut.gov site search for "ice rink" rendered no results, and the Heber Valley tourism page "Icy Fun in Heber Valley" (gohebervalley.com) lists only the Midway Ice Rink for skating, in neighbouring Midway (in the dataset). No outdoor ice found in Heber City itself.',
  'UT/Ogden':
    'Checked 2026-11-21. An ogdencity.gov site search for "ice skating" lists nothing, and Visit Ogden’s directory has only the indoor Weber County Ice Sheet (4390 Harrison Blvd.) and Neptune, a roller rink. Pineview Reservoir skating appears only in an undated Visit Ogden blog, with no operator clearing it.',
  'UT/West Valley City':
    'Checked 2026-11-21. The only ice found is Salt Lake County’s Acord Ice Center (5353 W. 3100 S.), indoor, per search listings of the county page. wvc-ut.gov search returned 404, and no city page listing outdoor ice was found. Nearest outdoor ice is the Gallivan Center in Salt Lake City.',
  'PA/Scranton':
    'Checked 2026-11-21. A scrantonpa.gov site search for "ice skating" returns no results, and the Nay Aug Park listings found cover its pool, not ice. Downtown on Ice (Jan. 2026) is an ice-sculpture festival, and the Courthouse Square rink that county officials sought proposals for was synthetic, in an undated radio report. No outdoor ice found.',
  'PA/Allentown':
    'Checked 2026-11-21. An allentownpa.gov site search for "ice skating" returns nothing. The only Allentown outdoor skating found was the Union Terrace pond in a 2023 personal blog recollection, with no city page behind it. The nearby rinks are in Bethlehem (its own queue entry).',
  'PA/Altoona':
    'Checked 2026-11-22. The city Parks & Recreation page (altoonapa.gov/visitors/parks) lists parks, community centers, tennis and pickleball courts, Prospect Pool and a spray park, and says nothing about ice; year-round programs are referred to Central Blair Recreation and Parks Commission (cbrcparks.org, not read). The only Altoona ice found is Galactic Ice (750 Park Ave.), a rink facility not confirmed outdoor. "Altoona outdoor rink" results are the Iowa Wild rink in Altoona, Iowa.',
  'PA/Johnstown':
    'Checked 2026-11-22. Downtown Central Park is under a city renovation, and Discover Downtown Johnstown moved its 2025 holiday events to Peoples Natural Gas Park, per news reports seen in search (not read). The "Central Park Ice Skating" page that searches return (two-rivers.org/node/6724) is Two Rivers, Wisconsin, not Johnstown. The ice found is indoor: 1st Summit Arena at the War Memorial and the North Central Recreation Center in Ebensburg. No operator page listing outdoor ice was found (none was read). Retry once the Central Park renovation finishes.',
  'PA/Meadville':
    'Checked 2026-11-22. Visit Crawford County’s MARC listing (visitcrawford.org/listing/meadville-area-recreation-complex-marc/) puts the George S. DeArment Ice Arena inside the main facility at 800 Thurston Rd., open September–March; its outdoor facilities are soccer and baseball fields, tennis courts, a shelter and a skate park, no ice. Diamond Park listings mention concerts and festivals, not skating.',
  'PA/Harrisburg':
    'Checked 2026-11-22. The city Parks & Recreation page (harrisburgpa.gov/services/parks_recreation/) lists its 25 parks and playgrounds (City Island, Riverfront Park, Reservoir Park, Italian Lake and the rest) and says nothing about ice or skating. The city’s M&T Bank Ice & Fire Festival page (Mar. 6, 2027) has ice sculptures, a 30-ft ice slide and roller skating in the City Island Carousel Pavilion, with no ice rink. The only ice found is indoor: Twin Ponds (3904 Corey Rd.), per search listings (not read). No outdoor ice found.',
  'NJ/Princeton':
    'Checked 2026-11-21. The Daily Princetonian (Feb. 11, 2026) reports the municipality stopped allowing skating on Lake Carnegie in 2025 on safety grounds and stopped testing the ice; the lake was last opened in 2014-15. A palmersquare.com site search for "skating" finds no current rink (the 2019-24 Palmer Square rink was a seasonal pop-up). Hobey Baker Rink is indoor.',
  'NJ/Morristown':
    'Checked 2026-11-21. The only ice found in Morristown is indoor: the Morris County Park Commission\'s Mennen Sports Arena (161 Hanover Ave.) and Twin Oaks. Searches found no town page listing outdoor ice (no town page was read). Most "Morristown outdoor rink" results are the fire-department rink in Morristown, New York.',
  'NJ/Hoboken':
    'Checked 2026-11-21. The city\'s Johnny Ray McDonald Jr. Hockey Rink (124 Grand St.) was renovated for a youth ball-hockey program (hobokennj.gov, Aug. 26, 2025), not ice. The only Hoboken skating found was a synthetic pop-up under the 14th St. viaduct in 2016-17. Nearest outdoor ice is Newport Skates in Jersey City.',
  'NJ/Summit':
    'Checked 2026-11-22. A summitcommunityprograms.com site search for "skating" finds only one-day events in the Elm Street parking lot (Miracle on Elm Street, Nov. 28, 2025; skating days in 2016 that Patch described as a rented synthetic rink) and roller skating at the Rec. cityofsummit.org lists Memorial Field with a playground and field house, no ice. No standing outdoor ice found.',
  'NJ/Mahwah':
    'Checked 2026-11-22. A mahwahtwp.org site search for "ice skating" returns senior-trip flyers (Rockefeller Center) and a hockey association listing, no township rink. The DARE rink behind the municipal pool and the MMA rink appear only in undated Patch items, the latter reported closed over council safety concerns. No outdoor ice found.',
  'NE/Columbus':
    'Checked 2026-11-22. A columbusne.us site search for "ice skating" returned no results, and the Parks & Recreation page and its Nov. 2026 Park Bench newsletters mention no rink. Centennial Park has new multi-use courts, not ice. Most "Columbus ice rink" results are Columbus, Georgia (indoor).',
  'NE/Scottsbluff':
    'Checked 2026-11-22. The scottsbluff.org Parks & Recreation pages (index, parks directory, recreation, 18th Street Plaza) list a skate park but no ice, and a site search for "skating" returns nothing. A third-party Scottsbluff-Gering recreation listing names an outdoor rink with no location or operator; nothing on a city page backs it.',
  'NE/Kearney':
    'Checked 2026-11-21. A search of cityofkearney.org for "ice skating" returned no results, and the Apollo Park page lists only an inline (roller) hockey rink. The only Kearney skating listing found was a Visit Kearney holiday event from Jan. 2019. Most "Kearney outdoor rink" results are Kearney, Ontario.',
  'NE/Bellevue':
    'Checked 2026-11-21. A search of bellevue.net (City of Bellevue, NE) for "ice skating" returned only food-truck and ice-cream-truck forms. No outdoor ice found; Skate City on Fort Crook Rd. is a roller rink, and most "Bellevue ice rink" results are Bellevue, Washington.',
  'MT/Great Falls':
    'Checked 2026-11-21. The city FAQ (greatfallsmt.gov/m/faq, "Why hasn\'t Gibson Park been prepared for ice skating?") says the city has not made ice at Gibson Park for some time, because of pond dye and waterfowl, and does not own a resurfacer. It notes some people skate on Wadsworth Pond, which the city does not clear. The Great Falls Ice Plex is indoor. No city page lists outdoor ice.',
  'ME/Lewiston':
    'Checked 2026-11-21. The Lewiston Recreation Department facility list (lewistonme.myrec.com) has no ice rink, and the Androscoggin Bank Colisee is indoor. A booster-club rink behind Holy Family off Sabattus St. appears only in an undated Sun Journal round-up, and a 2024 Dufresne Plaza skate was a one-day holiday event.',
  'ME/Camden':
    'Checked 2026-11-21. The town Snow Bowl pages (camdensnowbowl.com, camdenmaine.gov Parks and Recreation) mention ice skating on Hosmer Pond only as history; the current pages offer the toboggan chute onto the pond, not skating. Listings that name Hosmer Pond skating are third-party.',
  'IN/Fishers':
    'Checked 2026-11-21. The only ice in Fishers is Fuel Tank at Fishers Ice Arena (12900 Fuel Way), two indoor sheets. Visit Hamilton County�s Nov. 3, 2026 skating guide and Patch�s Jan. 2026 round-up name no outdoor rink or pond in Fishers; the nearest outdoor ice is Carmel�s Carter Green. fishersin.gov returned 403, so no city parks page was read.',
  'IN/Evansville':
    'Checked 2026-11-21. City-owned Swonder Ice Arena (209 N. Boeke Rd.) is two indoor arenas. The only outdoor skating found was Franklin on Ice, a synthetic rink on the West Branch Library lawn in a 2016 radio post, with nothing current. evansvillegov.org parks returned 403.',
  'ID/Boise':
    'Checked 2026-11-21. Boise Parks and Recreation skates only at Idaho IceWorld (7072 S. Eisenman Rd.), which is indoor. Downtown’s Glide on Grove (Downtown Boise Association, Grove Plaza) is synthetic ice — sheeted plastic on a platform, per Boise State Public Radio 2023 and Lite 2025 — not ice. No city page lists outdoor ice.',
  'IA/Davenport':
    'Checked 2026-11-21. The city’s ice is The River’s Edge, 700 W. River Dr., which is indoor. The Vander Veer Botanical Park page mentions the lagoon only for fishing; lagoon skating appears only in 2021 radio reports, with no current city page behind it.',
  'IA/Waterloo':
    'Checked 2026-11-21. Waterloo Leisure Services lists only Young Arena (indoor, 125 Commercial St.) for skating; no city page lists outdoor ice. Most "Waterloo outdoor rink" results are Waterloo, Ontario.',
  'IA/Council Bluffs':
    'Checked 2026-11-22. A search of councilbluffs-ia.gov for "ice skating" and "rink" finds only skate parks (Broadway, Cochran, Manawa City Park skate elements) and no ice rink. The CVB\'s winter-activities page (unleashcb.com) sends skaters across the river to the Skate Ribbon in Omaha and names no rink in Council Bluffs.',
  'OR/Portland':
    'Checked 2026-11-21. Lloyd Center, the only permanent rink in the city (indoor), closed in Aug. 2026 (KPTV, Aug. 8, 2026). The seasonal downtown Portland Winter Ice Rink on Naito Parkway ran in 2023-24 and 2024-25, but its site, wintericerinkpdx.com, is now a parked domain and no 2026-27 season was found. OMSI On Ice (Nov. 14, 2026 to Jan. 3, 2027) is indoor synthetic ice. No Portland Parks page listing outdoor ice was found.',
  'OR/Eugene':
    'Checked 2026-11-21. Searches found only The Rink Exchange at the Lane Events Center (796 W. 13th Ave.), indoor, which Eugene Weekly (Dec. 2023) called the city\'s only ice rink. No city or park-district page listing outdoor ice was found (none was read).',
  'OR/Salem':
    'Checked 2026-11-21. Salem on Ice, a seasonal rink at Riverfront City Park, appears only in 2017-19 news; salemonice.com did not load, and no current season or City of Salem page was found.',
  'OR/Medford':
    'Checked 2026-11-21. The only Medford ice found is The RRRink, indoor (1349 Center Dr.). The nearest outdoor ice is the Ashland Rotary Centennial Ice Rink in Ashland (its own queue entry), which did not open in 2025-26. No Medford Parks page was read.',
  'OR/Hood River':
    'Checked 2026-11-21. The Hood River Valley Parks + Recreation District parks overview (hoodriverparksandrec.org/parks-overview) lists its parks and facilities (Aquatic Center, Skate Park, pump track) with no ice rink or skating pond, and searches found no outdoor ice in Hood River.',
  'OR/Corvallis':
    'Checked 2026-11-21. A corvallisoregon.gov site search for "ice skating" returns no results, and searches found no outdoor ice in Corvallis; the only Corvallis Parks and Recreation skating found was a trip to Portland’s (now closed, indoor) Lloyd Center rink.',
  'OR/La Grande':
    'Checked 2026-11-21. A cityoflagrande.org site search for "skating" returns only the Pioneer Park SK8 (skateboard) Park and planning documents; the Parks & Recreation divisions are aquatics, recreation, parks maintenance and urban forestry, with no ice. Searches found no outdoor ice in La Grande; the nearest found is in Enterprise and Pendleton.',
  'OR/Baker City':
    'Checked 2026-11-21. The city used to flood the Sam-O Park basketball court as a skating rink, but per the Baker City Herald (June 9, 2025) that ended in 2018 when the court would no longer hold water, and the council voted to let Baker Loves Bikes remove the court for a bike jump park. A bakercity.com search for "ice skating" returned nothing. No current outdoor ice found.',
  'RI/Pawtucket':
    'Checked 2026-11-21. The city Parks and Recreation seasonal page (pawtucketri.gov/parks-and-recreation/seasonal-booklet-and-information) lists Slater Park rentals, the carousel and the pool, and nothing on skating. The only Pawtucket ice found is the Dennis M. Lynch Arena (Blackstone Valley Sports Center), which is indoor.',
  'RI/Cranston':
    'Checked 2026-11-21. The Cranston Parks and Recreation page (cranstonri.gov) lists no ice, and the city rink (Cranston Veterans Memorial Ice Rink) is indoor. Meshanticut pond skating appears only in an undated state release; the current RI State Parks winter-safety page names no monitored skating ponds.',
  'RI/Warwick':
    'Checked 2026-11-21. Thayer Arena (975 Sandy Lane) is indoor. Goddard Memorial State Park pond skating appears only in a 2009 DEM release; the current RI State Parks winter-safety page (riparks.ri.gov) lists Goddard for sledding and snow activities, not skating, and names no monitored ponds. warwickri.gov parks returned 404.',
  'RI/Smithfield':
    'Checked 2026-11-21. The town ice is the Smithfield Municipal Ice Rink (109 Pleasant View Ave.); its page (smithfieldri.gov/departments/ice-rink) describes the town hockey and figure-skating arena with public sessions and never says outdoor. The Parks, Recreation Facilities & Beaches page lists fields, courts and two summer beaches, with no outdoor skating rink or monitored pond.',
  'RI/Newport':
    'Checked 2026-11-21 and 2026-12-05. Newport had two outdoor rinks and neither is running. Discover Newport, the city\'s visitors bureau, says the Newport Harbor Island Resort rink (1 Goat Island, formerly Gurney\'s) is "taking a hiatus this winter season" and marks it "Current status: hibernating" (discovernewport.org/blog/post/ice-skating-rink, read 2026-12-05; the post is undated but live beside the current December guides). The resort\'s own site refused the connection on both dates. The downtown Newport Skating Center domain (newportskatingcenter.com) is parked, and newportri.gov has no skating page. Reopen this place if the resort announces a season.',
  'RI/South Kingstown':
    'Checked 2026-11-21. The Parks & Recreation Locations & Directions page (southkingstownri.gov/254) lists 18 parks with no rink, and a southkingstownri.gov site search for "skating" returns no results. The only local ice found is the indoor URI Boss Ice Arena. A Patch listing places the Washington Trust Community Skating Center (61 Main St.) in South Kingstown; not confirmed against an operator page.',
  'CT/Bridgeport':
    'Checked 2026-11-20. The city-owned rink, Wonderland of Ice on Glenwood Ave, is indoor. No city parks page lists outdoor ice, and the "downtown artificial rink" listing that turns up in search is on a West Virginia tourism site.',
  'CT/Greenwich':
    'Checked 2026-11-21. The town rink, Dorothy Hamill Ice Rink (1 Sue Merz Way), is listed on its Parks & Rec page (greenwichct.gov/2166) as an "Indoor Ice Rink", open mid-September to mid-March; a replacement building is being planned. A greenwichct.gov site search for "ice skating" turns up only Hamill pages, lessons and the replacement project, with no outdoor rink or monitored pond.',
  'CT/Norwalk':
    'Checked 2026-11-21. A norwalkct.gov site search for "ice skating" returns no rink page; the only rink item is a 2015 Recreation & Parks request for proposals for a seasonal refrigerated rink. Patch reported the tented Veterans Park rinks would not return, and SoNo Ice House is indoor. No current outdoor ice found.',
  'CT/Danbury':
    'Checked 2026-11-21. A danbury-ct.gov site search for "skating" returns only zoning and capital-budget documents, no rink or pond page. The Danbury Ice Arena (1 Independence Way) is indoor. No outdoor ice found.',
  'VT/Brattleboro':
    'Checked 2026-11-21. The town rink is the Nelson Withington Skating Facility in Living Memorial Park (61 Memorial Park Dr.); its page (brattleboro.gov/skating-facility) gives the 2026-27 season (Oct. 24 to Mar. 7), hours and prices but never says outdoor, and the town’s roof-replacement project and bid notices describe a roofed metal building. No other town page lists outdoor skating.',
  'MT/Whitefish':
    'Checked 2026-11-22. The City of Whitefish Parks Facilities page (cityofwhitefish.gov/568) lists the Stumptown Ice Den at Mountain Trails Park (715 Wisconsin Ave.) as an "Indoor ice rink", managed by the Whitefish Sports Facilities Foundation, and no other ice.',
  'MT/Havre':
    'Checked 2026-11-22. The City of Havre Parks & Recreation page (ci.havre.mt.us/parks-recreation) lists 20 parks with a pool, ball fields, courts and trails, no ice. The Havre Ice Dome (2585 5th Ave. SE) is indoor, per its tourism listings; no city page mentions it.',
  'MT/Columbia Falls':
    'Checked 2026-11-22. The City of Columbia Falls home page, Regional Recreation page and Rivers Edge Park page (cityofcolumbiafalls.org/1246) mention no ice rink or skating; Rivers Edge has a fishing pond with no skating listed. No outdoor ice found.',
  'NY/Ithaca':
    'Checked 2026-11-23. The city rink is Cass Park Rink (701 Taughannock Blvd.). It opened in 1972 as open-air but was fully enclosed in 2022: the Friends of the Ithaca Youth Bureau page (friendsiyb.squarespace.com/cass) records its Nov. 5, 2022 re-opening "as an enclosed facility". The city facility page for the rink returned a 404. No other public outdoor ice found in Ithaca.',
  'NY/Potsdam':
    'Checked 2026-11-23. The village rink is Pine Street Arena, an indoor arena run by Potsdam Recreation (per NorthCountryNow schedule stories). The Village of Potsdam home page (villageofpotsdamny.gov) mentions no outdoor rink or skating. The nearby outdoor rinks found (Parishville, Madrid, Canton Pavilion) are in other towns.',
  'NY/Plattsburgh':
    'Checked 2026-11-23. The City of Plattsburgh Recreation page (cityofplattsburgh-ny.gov/node/1161) mentions no ice or skating. The city\'s resident ideas board (my.cityofplattsburgh-ny.gov/ideas/ice-rink) is a suggestion to revive a paved rink by the Oval gazebo that a resident says has not been used in decades. Public skating found is indoor (Ameri-Can North Sports Center, SUNY Plattsburgh Stafford Arena). The Town of Plattsburgh parks page did not render as text and was not read.',
  'NY/Canton':
    'Checked 2026-11-23. The village Parks & Recreation amenities list (cantonny.gov/services/parks_recreation/amenities.php) has one ice facility, the Canton Recreational Pavilion, which its own page (cantonny.gov/services/parks_recreation/pavilion.php) describes as "an indoor event center in the summer and community ice rink in the winter" with an artificial ice surface, locker rooms and a heated lobby. The outdoor rink beside the Pavilion appears only in old NorthCountryNow renovation stories; no village page lists it.',
  'NY/Niagara Falls':
    'Checked 2026-11-23. The City of Niagara Falls Recreation page (niagarafallsny.gov/residents/recreation/index.php) lists one ice rink, the Hyde Park Ice Pavilion (911 Robbins Dr.), which Destination Niagara USA describes as "two indoor skating rinks". The downtown outdoor Rainbow Rink (First St. & Rainbow Blvd.) appears only in an undated WKBW story (Nov. 30 opening on a Friday, so 2018); nothing current from the city.',
  'NY/Lake George':
    'Checked 2026-11-23. The Village of Lake George site (villagelakegeorge.digitaltowpathny.gov) mentions no skating. The village’s Beach Road rink at Lights at the Lake is synthetic ice (lakegeorge.com tourism listing, 2024-25 season), so it is not ice. The Lake George Recreation Center listing names no rink. The nearby outdoor rinks (Warrensburg, Chestertown, Glens Falls Crandall Park) are in other towns.',
  'WI/Janesville':
    'Checked 2026-11-23. The city Parks General Information page (janesvillewi.gov/departments-services/public-works/parks-division/parks-general-information) says ice skating is available indoors at the Janesville Ice Arena (821 Beloit Ave.) during public skate hours and names no outdoor rink or pond. Search found no other city page with outdoor ice.',
  'WI/Fond du Lac':
    'Checked 2026-11-23. The city parks pages (fdl.wi.gov/parks, /parks/parks) list no ice rink, and the site search for rink, ice rink and skating turns up only the McDermott Park rink (Johnson St. at Coffman Ave.), which is synthetic ice: the city bid notice (fdl.wi.gov/administration/2024-029-mcdermott-park-synthetic-ice-rink, Jan. 2024) and the 2025-2029 outdoor recreation plan both call it a synthetic ice rink, so it does not belong in an ice dataset. The Lakeside Park master plan proposes another synthetic rink on Oven Island. Blue Line Family Ice Center is indoor.',
  'BC/Burnaby':
    'Checked 2026-11-25. The city’s recreation facilities page (burnaby.ca/recreation-and-arts/recreation-facilities) lists three rinks, all in arenas (Bill Copeland, Kensington, Rosemary Brown); its outdoor list is pools, courts, multi-use boxes and skateboard parks, with no ice. Web searches found no seasonal outdoor rink either. burnaby.ca’s own site search did not return results to a direct fetch. Recheck if one is announced.',
  'BC/Revelstoke':
    'Checked 2026-11-25. Every entry in the city’s Parks & Recreational Facilities map (linked from revelstoke.ca/1759/Parks) was read: its only ice is the Revelstoke Forum, an indoor arena. The city’s parks, recreation and arena pages and Tourism Revelstoke’s winter, family activities and winter family itinerary pages name no outdoor rink, and searches found none. A travel blog mentions skating on Three Valley Lake, 20 minutes out, with no operator. Recheck if one is announced.',
  'NS/Sydney':
    'Checked 2026-11-25. CBRM’s Facilities & Fields page lists arenas, fields and skateparks, its Parks, Trails & Green Spaces page lists no skating, and a cbrm.ns.ca search for "outdoor rink" finds no rink page. Open Hearth Park is Build Nova Scotia’s; its park and amenities pages (buildns.ca) mention no rink. A new rink opened in Sydney with the Taste of Winter festival in January 2018 (CTV); nothing current was found.',
  'NS/Bridgewater':
    'Checked 2026-11-25. The town’s recreation services, parks and trails, sport and rec facilities and Bridgewater Borrows pages and its Pijinuiskaq, Generations, Shipyards Landing, LaHave and Michelin park pages (bridgewater.ca) mention no skating or rink, and the February 2026 Frost Fair notice has none. The old Memorial Arena at 123 Empire St is no longer an arena. The county’s rink is indoor, at the Lifestyle Centre. A search listing of a 2016 directory entry mentions an outdoor rink and a Pine Grove skating party; the directory’s certificate had expired and it was not read.',
  'NS/Yarmouth':
    'Checked 2026-11-25. The town’s parks and trails and recreation pages name no outdoor ice; its active living guide mentions skating in winter and names only the Mariners Centre. A yarmouthrecreation.ca search for “rink” and “skating” finds the Play On ball hockey rink (Mariners Centre), which is not ice. The town’s 2025 draft master plan names no outdoor rink. A volunteer rink at the former South Centennial School was flooded in Feb. 2022 (yourtricounties.ca); nothing newer was found. The outdoor rink in Clare is synthetic, and in another municipality.',
  'NL/Paradise':
    'Checked 2026-11-25. The town’s skating, winter activities, things to do, facilities and Paradise Park pages (paradise.ca/parks-recreation-culture) list only the two indoor sheets at the Paradise Double Ice Complex; outdoors in winter the town offers a sliding hill, trails and ski and snowshoe rental. A search listing says the 2025 Paradise Park Master Plan mentions a possible outdoor skating surface; the plan’s PDF did not load and was not read.',
  'NL/Gander':
    'Checked 2026-11-25. The town’s parks and playgrounds, recreation programs, amenities, attractions and Steele Community Centre pages (gander.ca, formerly gandercanada.com) name no outdoor ice; skating is at the Steele Community Centre. The SnoBreak page answered 404. Web searches found no outdoor rink in the town; the outdoor rink CBC covered in 2022 is at Gander Bay, a different community.',
  'NL/Grand Falls-Windsor':
    'Checked 2026-11-25. The town’s recreation programs page and its Public Skating & Shinny Hockey page (grandfallswindsor.com) put all skating and shinny in its two stadiums, Windsor and Joe Byrne Memorial. Searches of the site for "outdoor rink" and "outdoor skating" turn up no rink, and web searches found none either. The Recreational Facilities page loads empty ("Gallery not found"), so there was no facility list to read.',
  'NL/Torbay':
    'Checked 2026-11-25. The town’s parks and trails, facility rentals, town events, town programs and newcomer pages and its Winter 2026, Spring 2026 and Fall 2026 community guides (torbay.ca) name no outdoor ice; community skates are at the Jack Byrne Regional Sport and Entertainment Centre. The skate park at Torbay Common is listed with the playgrounds, not as ice. Web searches found no outdoor rink either.',
  'YT/Watson Lake':
    'Checked 2026-11-25. The town’s Parks & Trails and Parks and Recreation Department pages (watsonlake.ca/parks-trails, /recreation) name no outdoor ice rink; skating is in the Recreation Centre arena. Wye Lake Park’s winter uses are sledding, cross-country skiing and a February outdoor bonspiel. A visitor guide found in a search lists skating on Hour Lake, with nothing from an operator. The Yukon sport and recreation infrastructure report (yukon.ca, 2025) answered 403 and was not read. Town recreation 867-536-8020.',
  'YT/Haines Junction':
    'Checked 2026-11-25. The village’s parks and playgrounds, facilities, recreating, attractions and recreation planning pages (hainesjunction.ca) name no outdoor ice; skating is in the Bill Brewster Arena, and the winter play area named is the Tomlin Hill sliding hill. Web searches found no outdoor rink either. The Yukon sport and recreation infrastructure report (yukon.ca, 2025) answered 403 and was not read. Village office 867-634-7100.',
  'NT/Fort Smith':
    'Checked 2026-11-25. The town’s winter activities, recreation, recreation facilities, Community and Recreation Centre and Centennial Arena pages and its visitor guide (fortsmith.ca) name no outdoor ice; skating is in the Centennial Arena. In the 2020 engagement for its Community Services Master Plan, an outdoor rink with lights was something residents asked for, and the plan’s facility table has none. Web searches found no outdoor rink either. Town recreation 867-872-8228.',
  'NB/Sackville':
    'Checked 2026-11-25. Sackville is part of Tantramar, whose Ice Hockey and Skating page names two places to skate: the indoor Civic Centre in Sackville and the outdoor rink in Dorchester, which is in the dataset under its own town. The Lillas Fawcett Park and Silver Lake, Bill Johnstone Memorial Park and playgrounds pages mention no skating, and every Sackville skate in the Winterfest 2026 brochure is in the Civic Centre. sackville.com did not answer.',
};

/** Places whose rinks are in the dataset but which are not finished. */
export const PARTIAL = {
  'ND/Devils Lake':
    'No rink added; all three Park Board outdoor rinks are sourced (dlbp.specialdistrict.org/ice-skating, /ruger-park, /lakewood-park) but parked in data/rinks/_pending.json. Ruger Park (lighted, boards, warming house), Lakewood Park (lighted outdoor hockey rink) and the Burdick Arena outdoor rink are not in OpenStreetMap under any name tried, and the Board gives no street addresses (Ruger: "5th Avenue & 12th Street North" only). Needs addresses from the Recreation Office (701-662-8243). Checked 2026-11-23.',
  'ND/Jamestown':
    'McElroy Park is in. Leapaldt Park, the other free outdoor rink on jamestownparksandrec.com/winter-recreation, is parked in data/rinks/_pending.json: not in OpenStreetMap and the city gives no address. Meidinger Park appears only on older city pages, not the 2026-27 one, so it was not added. Checked 2026-11-23.',
  'WI/Kenosha':
    'No rink added. kenosha.org (parks Locations & Amenities page) served a bot-verification page (HTTP 403) to both a direct fetch and the browser on 2026-11-23, so no operator page was read. Search listings and Visit Kenosha describe a free 32 x 60 ft city rink at Veterans Memorial Park with loaner skates, and a Feb. 2024 city release also names a Poerio Park rink; neither is confirmed for 2026-27.',
  'WI/Sheboygan':
    'No rink added. sheboyganwi.gov served a bot-verification page (HTTP 403) on 2026-11-23, so no parks page was read. Search over that site turned up only facility pages (Kiwanis, Evergreen, Voigt, Grace parks) with no ice listed in their snippets. The nearby Rochester Park rink is Sheboygan Falls, a different city; Blue Line Ice Arena is indoor.',
  'WI/Racine':
    'No rink added. Checked 2026-11-23: City of Racine Parks pages (cityofracinewi.gov park listings, Pershing Park) name no outdoor ice. The only outdoor rink found is the Downtown Racine Corporation rink on Monument Square, described in a Racine County Eye article from Jan. 2019 (updated Feb. 2020); racinedowntown.com search has nothing current, so it is not confirmed for 2026-27.',
  'WI/Hayward':
    'No rink added. The city parks page (cityofhaywardwi.gov/parks) says the Tot Lot field at Fourth St. and Minnesota Ave. is flooded for public skating; that rink is parked in data/rinks/_pending.json because OSM has no Tot Lot and the city gives only a corner. A Hayward Sports Center outdoor rink (10475 Sutliff Dr.) appears only in a Jan. 2025 Chamber guide; the Sports Center pages do not mention it, so it is not added. Checked 2026-11-23.',
  'WI/Rhinelander':
    'Pioneer Park is in, but its only city source is the adopted 2023-2027 outdoor recreation plan; the city parks pages (rhinelanderwi.us parks_and_facilities, pioneer_park) say nothing about a rink, and no 2026-27 season notice, hours or price was found. Confirm with Parks, Buildings & Grounds (715-490-6841). Checked 2026-11-23.',
  'WI/Waukesha':
    'Lowell and Buchner are in. The city rink page (waukesha-wi.gov/government/departments/ice-skating-rinks.php) still said both were "closed for the season" when read, undated, so nothing confirms the 2026-27 season yet. Recheck in December. Checked 2026-11-23.',
  'WI/Stevens Point':
    'Goerke and Iverson are in; East Oaks Park is parked (no geocode). The city rink table (stevenspoint.com/164) also lists a lighted, unstaffed "Downtown" rink but gives no location; tourism listings place it in the Mathias Mitchell Public Square (820 Main St.), but that page returned 403, so it is not added.',
  'CO/Steamboat Springs':
    'The city’s free outdoor rink on the Howelsen Hill tennis courts is sourced from steamboatsprings.net/1136/Outdoor-Ice-Rink but parked in data/rinks/_pending.json: OSM does not name the tennis courts, and the arena and ski-area points are not the outdoor sheet. The page said "Closed For The 25-26 Season" when read. Skeeter’s rink at Steamboat Square appears only in old listings and was not checked against an operator page. Checked 2026-11-23.',
  'CO/Durango':
    'No rink added. The city rink is Chapman Hill (500 Florida Rd.; 970-375-7395), and its pages (durangogov.org/ChapmanHill, durangoco.gov/1488/Ice-Rink-Roller-Rink) give public skate, stick and puck and drop-in hockey, with 2026 prices (adult $8, youth/senior $7, 3 and under free, rental $3, drop-in hockey $10). Neither page says outdoor, covered or enclosed, so it was not added. Confirm with Parks & Recreation (970-375-7321). Checked 2026-11-23.',
  'NH/Hanover':
    'No rink added. Dartmouth runs both public outdoor rinks: a 70 x 120 ft rink on the north side of the Green (President’s Office, open to the public since winter 2023-24, per president.dartmouth.edu, Dec. 18, 2023) and Occom Pond (Outdoor Programs Office). The newest Dartmouth pages found are from Jan.-Feb. 2025; the outdoors.dartmouth.edu site has no skating page and its Winter.pdf was not readable as text. Nothing for 2025-26 or 2026-27 was read. Find a current Dartmouth page for either rink. Checked 2026-11-22.',
  'NH/Berlin':
    'No rink added. A Berlin Sun story (conwaydailysun.com, undated, returned HTTP 429) reportedly says the city keeps five outdoor rinks, the largest by the recreation center on Green Street, but the city Recreation & Parks pages (berlinnh.gov/189, /344 Parks & Athletic Facilities) list no rink or ice. The printable facilities list (berlinnh.gov/DocumentCenter/View/632) was not read. Call Recreation & Parks (603-752-2010). Checked 2026-11-22.',
  'NH/Jackson':
    'No rink added. Nestlenook Farm (Dinsmore Rd.) is widely listed for a natural-ice skating park on Emerald Pond, but nestlenook.com is now a parked domain-for-sale page and visitnh.gov returned 403, so no operator page was read; addresses in listings conflict (66 vs. 70 Dinsmore Rd.). Find the farm’s current site or call 603-383-7101. Checked 2026-11-22.',
  'ME/Kennebunk':
    'The Waterhouse Center rink is sourced from the town Ice Rink page (kennebunkmaine.us/595) but parked in data/rinks/_pending.json: OpenStreetMap has no feature for it under any name tried, and the page gives no street address. Needs a geocodable venue name or an address from a town page. Checked 2026-11-22.',
  'ME/Presque Isle':
    'No rink added. University of Maine and Maine Tourism listings name a Riverside Park Ice Rink (Riverside Dr & Chapman St) run by Recreation & Parks, but neither presqueislemaine.gov (Recreation & Parks pages) nor the department site pirec.org (home, Riverside Bicentennial Park page) mentions ice or skating. Retry pirec.org in December, check the department Facebook page, or call 207-764-2545. Checked 2026-11-22.',
  'ME/Rangeley':
    'Haley Pond Park is in, from the town Parks & Recreation page, which lists only "ice skating". Search summaries say the Rangeley Skating Club runs the rink with a warming hut, lights and free loaner skates, but rangeleyskatingclub.com did not resolve, so none of that was read. Retry the club site or call 207-864-2771. Checked 2026-11-22.',
  'ME/Waterville':
    'The Alfond Youth & Community Center rink is in, from a one-line city FAQ. The center site (clubaycc.org) has no rink page and /programs returned 403; hours, size and price are unpublished. Checked 2026-11-22.',
  'ME/Orono':
    'The Orono Municipal Ice Rink is sourced from the town (Orono Observer Dec. 2026-Feb. 2027; orono.org/602 Parks and Open Areas) but parked in data/rinks/_pending.json: no town page says where it is. A Feb. 2023 i95rocks.com post puts it behind Orono High School and names a second Pop-Up rink across from the Public Safety Building, but it is too old to cite and no town page mentions the pop-up rink. orono.org has no rink page; check the Parks & Recreation Facebook page or call 207-889-6913. Checked 2026-11-23.',
  'IL/Naperville':
    'The five Park District rinks are in. The Rink at Block 59, a private refrigerated rink, appears only in a naperville.com news story; no operator page was read. Checked 2026-11-22.',
  'IL/Skokie':
    "No rink added; Westfield Old Orchard Ice Rink parked in data/rinks/_pending.json. The only Skokie Park District page for it is an undated news post whose 'Friday, November 25' opening places it in 2022; no 2026-27 page found on skokieparks.org. Skatium is indoor. Re-check for a current Old Orchard notice or call Skatium, 847-929-7901. Checked 2026-11-23.",
  'IL/Wilmette':
    'Mallinckrodt and Thornwood are in. Gillson Park, the third district rink, is parked: the page marks it not available in 2025 and says nothing yet about 2026-27. Checked 2026-11-23.',
  'IL/Aurora':
    'The two Fox Valley Park District rinks (Eola, Prisco) are in, but the newest district page is from Dec. 2, 2025; no 2026-27 notice yet. Oakhurst Forest Preserve, which Kane County is said to allow skating on, has not been read. Checked 2026-11-22.',
  'AK/Kenai':
    'Kenai Multi-Purpose Facility Ice Rink (9775 Kenai Spur Hwy) is sourced from the city page but parked in data/rinks/_pending.json: OpenStreetMap has no feature for it under any name tried (retried 2026-11-22), and the house number returns only the highway midpoint. Needs a geocodable venue name or an operator-published coordinate.',
  'AK/Eagle River':
    'No rink added. The Eagle River/Chugiak Parks & Recreation page on muni.org (read 2026-11-22) lists no rink, and the department’s own park site (erparks.muni.org, which search results show listing a winter ice rink at Eagle River Town Square Park, 11924 Business Blvd) returned a Cloudflare 1033 tunnel error that day. Mirror Lake skating appears only in news (a January 2026 pop-up skate) and an old 2023-24 status table. Retry erparks.muni.org, or call 907-343-1500.',
  'MT/Kalispell':
    'No rink added. Flathead Beacon pieces (2008-2014) describe the volunteer Woodland Ice Center and pond skating at Woodland Park, but the city Woodland Park page (kalispell.com/830, read 2026-11-22) lists only pavilions, a skatepark and "ponds with wildlife", and the Flathead Valley Hockey Association sites (flatheadflames.org, fvha.org) no longer resolve. Retry with a current FVHA page or ask Kalispell Parks (406-758-7718).',
  'MT/Livingston':
    'No rink added. Livingston Ice (livingstonice.org, read 2026-11-22; linked from the Park County Fairgrounds page) runs a free rink "inside the Steer Barn" at the Park County Fairgrounds, reopening Thanksgiving Day 2026. The site says it has a roof but no chiller; it does not say whether the barn is open-sided, so it could not be confirmed as outdoor ice. City recreation pages list no rink.',
  'AK/Fairbanks':
    'No rink added. The Fairbanks North Star Borough Parks & Recreation "Your Facilities" page (fnsb.gov/1034, read 2026-11-22) lists Big Dipper Ice Arena (indoor) and reservable ice-fishing houses at Chena Lake and Tanana Lakes, but no outdoor rink. Only tourism listings (alaska.org) describe three outdoor rinks at the Hez Ray Sports Complex, with no address or operator page; the fnsb.gov site search returned nothing for "Hez Ray" or "skating". The borough points to a Park Finder GIS app that was not read. Ask FNSB Parks (907-459-1070).',
  'AK/Palmer':
    'No rink added. The City of Palmer City Parks page (palmerak.org/community-development/page/palmer-city-parks) refused automated reads (HTTP 403) on 2026-11-22, so it was not read. The Palmer Sports Center sponsorship page (read the same day) says the city is only planning an outdoor rink as a future second sheet; the Sports Center itself is indoor. Retry the parks page, or ask the city.',
  'SD/Mitchell':
    'No rink added. The only mention of outdoor ice on cityofmitchellsd.gov is a "Munroe Park Outdoor Rink" line in the 2026 Budget Changes (DocumentCenter/View/5727); the Monroe Park facility page (1101 N. Edmonds) lists no rink, and the city ice is the indoor Ice Arena (/439/Ice-Arena). Retry the Parks page in December or call Parks & Rec (605-995-8450). Checked 2026-11-22.',
  'MI/Flint':
    'No rink added. The City of Flint Parks & Recreation page (cityofflint.com/parks-and-recreation, read 2026-11-22) names no ice. The one outdoor rink found, the UM-Flint rink at the University Pavilion (303 S. Saginaw St.), appears only in university news from 2016–2019 (news.umflint.edu refused automated reads with 403) and umflint.edu/recservices now 404s, so this season is unconfirmed. Ask UM-Flint or Flint Parks (810-766-7426 ext. 3037).',
  'MI/Houghton':
    'No rink added. The city’s ice is Dee Stadium (700 E. Lakeshore Dr., cityofhoughton.com/dee-st, read 2026-11-22), its ice arena with free weekly public skating October–April; the page does not call it outdoor, so it was not added. The flooded "ice ribbon" path at Kestner Waterfront Park appears only in 2021 news (Mining Gazette, WNMU), and a cityofhoughton.com search for "ice" finds nothing about it. Ask the city (906-482-1700) whether the ribbon is made this winter.',
  'MI/Royal Oak':
    'Zucker Park (formerly Exchange Park) added from the city facility page. The Rink at Royal Oak at Centennial Commons, a paid downtown rink since 2022, has no city page (a romi.gov search for "rink" returns nothing) and only prior-season news coverage, so it was not added. Find its operator page. Checked 2026-11-22.',
  'MI/Lansing':
    'No rink added. The only reports of a city-flooded rink at Washington Park (2516 S. Washington Ave., 55 x 90 ft, free, no hockey) are undated Fox47/WILX stories, now 404; no lansingmi.gov page was found (its site search returns 404). The downtown Reutter Park rink is synthetic ice per a Downtown Lansing Inc. repost of a Lansing State Journal story, so it does not belong in an ice dataset. Choose Lansing lists only indoor rinks and Meridian Township / DeWitt ponds outside the city. Checked 2026-11-22.',
  'MI/Marquette':
    'Reynolds Athletic Field rink is written up from the city Parks page but parked in _pending.json: no geocode under any name tried. Search results describe a Dec. 2025 city notice naming two more rinks (NE corner of Spring and 7th St., and Tourist Park Campground), but that notice and every other marquettemi.gov rink post tried now 404, so neither was added. Ask Parks & Rec (906-228-0460). Checked 2026-11-22.',
  'IN/Hammond':
    'No rink added. The city parks page (gohammond.com/parks, read 2026-11-22) lists "Ice Skating" and a warming house among Pulaski Park’s amenities (139th St. & Sheffield Ave.), with no season, hours or price. The city’s "Pulaski Park Ice Rink Now Open" post is undated in search and now 404s. A ConstructConnect listing for Pulaski Park Site Improvements (bid June 11, 2026, awarded) says the project redevelops "the existing ice rink and pool area into a skate park and mini pitch soccer fields". Ask Hammond Parks (219-853-6378) whether the rink survives this winter.',
  'ID/Hailey':
    'No rink added. Hailey Ice’s site (haileyice.org/about, read 2026-11-22) mentions its free outdoor natural ice sheet at McKercher Park and the Hailey Rodeo grounds only in the past tense, and lists only the indoor Campion Ice House (771 Main St. S.). An Eye on Sun Valley piece (Oct. 30, 2025) and tourism listings name an outdoor "Ron’s Rink" at the Ice House, but no operator page describes it. Ask Hailey Ice (208-928-4905).',
  'ID/Sandpoint':
    'No rink in Sandpoint itself. The area’s rink, The Pond (995 Kootenai Cutoff Rd., Ponderay), is written up from its operator’s pages but parked in _pending.json because the address geocodes only to the road midpoint. The city site (sandpointidaho.gov) has no skating in its park directory or site search (2026-11-22). Visit Sandpoint, the chamber’s site, says skaters use Lake Pend Oreille at the Third Avenue Pier and that the city often clears an area at City Beach; no city page confirms either, so neither was added.',
  'WY/Green River':
    'Stratton Myers Park "ice skating area" (City of Green River amenity list, 1795 Bridger Dr.) is parked in _pending.json: rechecked 2026-11-22, Nominatim still has no Stratton Myers Park under any spelling and the address resolves only to the Bridger Drive midpoint. The city page gives no season, surface or price. Needs a geocodable venue or a city page that places the ice.',
  'WY/Gillette':
    'No rink added. Rechecked 2026-11-22: Campbell County Parks & Rec (ccprd.com now redirects to campbellcountywy.gov/2353) lists only two ice venues on its Ice Arenas page (/1795), Campbell County Ice Arena and Spirit Hall, both indoor, and its site search finds nothing for skating. The city GIS layer that showed an "Ice Rink" polygon (gisportal.gillettewy.gov PWParksPathsRecMS) now returns 404 on every REST path tried. Ask City Parks (307-686-5275) whether that polygon is a flooded rink.',
  'WY/Riverton':
    'No rink added. Rechecked 2026-11-22: the city Parks page (rivertonwy.gov/departments/public_works/operations_division/parks.php) lists park amenities with no ice rink (Jaycee Park has a pond). The only rink reports are County 10 (Dec. 2022, Tonkinfellar Plaza, R Recreation) and a June 2025 city feasibility study saying volunteers run a seasonal outdoor hockey rink; neither gives a current season or address. R Recreation posts only on Facebook (not read). Call the city (307-856-2227).',
  'WA/Everett':
    'No rink added. The Port of Everett’s seasonal Pacific Ice rink at Pacific Rim Plaza, Waterfront Place (1028 13th St.) is the only outdoor ice found, but its page (portofeverett.com/pacificice) now redirects to the TicketSpice home page, and the newest Port notice found is for 2023-24. An April 2026 grant agreement titled "2026 Waterfront Place Winter" names no rink. Angel of the Winds Arena’s Everett Community Ice Rink is indoor. Retry the Port’s news page in late November or call the Port. Checked 2026-11-22.',
  'OR/Klamath Falls':
    'Bill Collier Ice Arena (Klamath Ice Sports, klamathicesports.org) is parked in _pending.json: it is not in OpenStreetMap under any name tried, and the operator pages read give no street address. Source and prices are recorded on the pending entry; it needs a geocodable address or venue. Checked 2026-11-21.',
  'MA/Brookline':
    'Kirrane Rink at Larz Anderson Park is parked in _pending.json: the town facility page gives the address but no town page says whether it opens for 2026–27, and design RFQs for a replacement rink went out in October 2025. brooklinerec.com site search returned nothing for skating or Kirrane. Checked 2026-11-21.',
  'MA/Northampton':
    'No rink added. The only outdoor ice found is the Look Park rink (40 by 80 ft, behind the Garden House), reported reopened in January 2024 by the Daily Hampshire Gazette and The Reminder. The operator’s site, lookpark.org, refused connections on 2026-11-22 (curl, browser and fetch all failed), so nothing current was read. The city site has no recreation page that loads (/1435/Recreation 404) and its search results load only by script. Retry lookpark.org or call the park. Checked 2026-11-22.',
  'VT/Montpelier':
    'No rink added. Search results and Vermont Public stories describe The Rink at State Street on the Statehouse lawn (city with Montpelier Alive and volunteers), but neither montpelieralive.com/winter nor the city Recreation page (montpelier-vt.org/838) or Facilities list mentions it. Retry in December or call Recreation (802-225-8699). Checked 2026-11-21; rechecked the same day: montpelier-vt.org/1184/Rec-Facilities and /915/Rec-Center (open gym and pickleball at 55 Barre St.) mention no skating either.',
  'VT/Burlington':
    'No rink added. The city Parks, Recreation & Waterfront site (enjoyburlington.com) refused the connection twice on 2026-11-21, once by direct fetch and once in a browser. Search summaries name outdoor rinks at Lakeside (Conger Ave.), Battery, Callahan, Roosevelt and Starr Farm parks, from the Hello Burlington tourism page and an enjoyburlington.com "Winter Updates" post (?p=2125), neither read. Leddy Park’s Paquette Arena is indoor. Retry enjoyburlington.com/winter-outdoors. Checked 2026-11-21.',
  'VT/South Burlington':
    'No rink added. sbvt.gov refused the connection twice on 2026-11-21 (direct fetch and browser), so the city Recreation & Parks pages were not read. The only outdoor lead is an "SBHS Outdoor Ice Rink is Now Open" school notice seen in search results, unread and undated. Cairns Arena (599 Swift St.) is indoor. Retry sbvt.gov or call Recreation & Parks. Checked 2026-11-21.',
  'VT/Middlebury':
    'No rink added. The town Parks in Town list (townofmiddlebury.org) and the Parks & Recreation and Getting Outdoors pages mention no skating. A 2021 Addison Independent story says the town built an outdoor rink on the rec fields by Mary Hogan School; nothing newer was found. Middlebury College’s outdoor rink by the McCullough Tent appears only in a Feb. 2021 student event, and Chip Kenyon Arena is indoor and closed to the public. Retry by calling Parks & Rec (802-458-8015). Checked 2026-11-21.',
  'VT/St. Johnsbury':
    'No rink added. The town Recreation page (stjvt.com/recreation) lists Four Seasons Park (26 Winter St.) and Buck Park (521 Portland St.) but says nothing about skating, and the Rec1 program catalog (secure.rec1.com/VT/st-johnsbury-vt/catalog) lists no skating program. Third-party event listings call them the town’s free outdoor rinks; those are not operator pages. Fenton Chester Arena is indoor. Retry the town’s Facebook page (facebook.com/stjrec) or call Recreation (802-397-1407). Checked 2026-11-21.',
  'VT/Waitsfield':
    'No rink added. Skatium (40 Slow Rd.) is an outdoor natural-ice rink run by a nonprofit, per the Mad River Valley Chamber listing (madrivervalley.com) and a 2018 Warren town notice, neither an operator page for this season. skatium.org does not resolve, and the rink posts on facebook.com/skatium, which was not read. Retry the Facebook page or call 802-496-8845. Checked 2026-11-21.',
  'VT/Barre':
    'No rink added. The city parks page (barrecity.org/city-parks-and-playgrounds.html) lists no outdoor skating. The only outdoor rink found, North Barre on Treatment Plant Dr., is in a 2017 Kids VT guide, too old to cite. BOR Ice and Turf Arena (barrecity.org/bor.html) is an enclosed arena. Retry by asking Barre Recreation. Checked 2026-11-21.',
  'UT/Park City':
    'The Resort Center rink and Basin Recreation’s Willow Creek pond are in. Park City Municipal’s two outdoor rinks on the City Park softball field are not: the only mentions found are the city’s 2024 Year in Review PDF and a KPCW story from Jan. 22, 2026, both prior seasons, and no parkcity.gov page lists them for 2026-27. Retry parkcity.gov recreation or the Ice Arena (600 Gillmor Way) in December. Checked 2026-11-21; rechecked 2026-11-22, the Ice Arena page (parkcity.gov/explore/ice_arena) still mentions no outdoor rinks.',
  'RI/Woonsocket':
    'No rink added. The River Island Park rink (Bernon St.) appears only in undated directory and news listings, one saying it failed inspection and closed for a season; a woonsocketri.gov site search for "skating" returns only council minutes, and the old parks URL 404s. Bernon Park pond flooding is in 2018 news. Retry by calling Parks and Recreation. Checked 2026-11-21; rechecked the same day: the city’s Parks & Recreation Division, City Parks, Recreation Destinations and River Island Art Park pages list no rink (the park page names a "Winter Wonderland" event, not skating). Rechecked 2026-12-05: woonsocketri.gov site searches for "skating" and "ice rink" return nothing, /parks-recreation is a 404, and web searches find only the undated Patch and 2018 Bernon Park items. Needs a phone call to Parks and Recreation, not another web pass.',
  'PA/Wilkes-Barre':
    'No rink added. The city page (wilkes-barre.city/icerink) lists the Ice Skating Rink on Public Square for 2026-27 (opens Nov. 21, 2026, closes week of Jan. 4; open daily dawn to dusk; free skates on dated weekend sessions), but never says whether the surface is real ice. The city’s 2022 announcement and a WNEP story describe it as a synthetic rink. Add it only if a city page says it is real ice. Checked 2026-11-22.',
  'PA/Philadelphia':
    'Dilworth Park and RiverRink are in. Philadelphia Parks & Recreation’s five rinks (Rizzo, Scanlon, Laura Sims Skatehouse, Simons, Tarken) are not: the only page found (phila.gov, Jan. 9, 2026) is last season’s, and it does not say which are open-air. Retry phila.gov in December for 2026-27 hours. Checked 2026-11-21.',
  'PA/Pittsburgh':
    'Schenley Park is in. Allegheny County’s North Park and South Park rinks are outside the city (Wexford/Allison Park and Bethel Park), and the county page still read "closed for the season" on 2026-11-21, so neither was added. Checked 2026-11-21.',
  'PA/State College':
    'No rink added. Centre Region Parks & Recreation’s Blue Spring Park rink (Boalsburg) appears only in its 2023 and 2025 Winter/Spring guides on issuu; crpr.org’s site search and its Nov. 19, 2026 winter-operations alert say nothing about skating. Pegula Ice Arena is indoor. Retry the CRPR 2026-27 winter guide when it is published. Checked 2026-11-21.',
  'OH/Columbus':
    'No rink added. Searches found only indoor ice in Columbus (OhioHealth Ice Haus, the Chiller rinks, Ohio State) and a one-season Blue Jackets Winter Park rink from 2021-22. The nearest current outdoor rink is Riverside Crossing Park in Dublin, a different city. columbus.gov search returned 403 and metroparks.net has no ice-skating page (404), so no Recreation and Parks or Metro Parks pond page was read. Checked 2026-11-21.',
  'OH/Cleveland':
    'The Public Square rink is in. The Rink at Wade Oval (University Circle Inc.) is not: universitycircle.org/rink carries no current skating details, and the newest item found is a 2023 newsroom post. Cleveland Metroparks pond skating was not checked. Checked 2026-11-21.',
  'OH/Akron':
    'Lock 3 is in, but its general admission price and ice-rink hours were not on the pages read (the winter page links to separate rink hours). Checked 2026-11-21.',
  'NJ/Newark':
    'No rink added. Newark Winter Village (Mulberry Commons Park) has an outdoor rink, but the only dated page found is a Newark City Parks Foundation release for the 2025-26 season (Dec. 13, 2025, open through Jan. 4, 2026); newarkwintervillage.com gives no 2026-27 dates or address. Branch Brook Park\'s rink is roller skating. Retry in December. Checked 2026-11-21.',
  'NJ/Jersey City':
    'Newport Skates is in. The city\'s Charlie Heger Ice Skating Rink at Pershing Field (800 Summit Ave.) is not: jerseycitynj.gov/iceskating still shows the 2021-22 season, and news reports describe closures since. Retry the city page or call Recreation (201-547-4392). Checked 2026-11-21.',
  'NE/Hastings':
    'No rink added. Search results point to a city page for a temporary outdoor rink at Lib\'s Park (cityofhastings.org/departments/parks-and-recreation/parks/ice-skating-rink.html), but the site serves a bot-check page (HTTP 403) to both the browser and a plain fetch, so it could not be read. Retry, or call Parks & Rec (402-461-2324). Checked 2026-11-22.',
  'NE/Lincoln':
    'No rink added. The Railyard Ice Rink (350 Canopy St., presented by the Lincoln Stars) is the only outdoor ice found, but its Downtown Lincoln Association listing now redirects to the DLA home page and the Lincoln Stars page is dated 2023 with no 2026-27 dates. lincoln.ne.gov has no ice-skating page. Retry in December, when the rink usually opens. Checked 2026-11-21.',
  'NE/Omaha':
    'UNMC, the RiverFront Skate Ribbon and Heartwood Preserve are in. City of Omaha Parks lists only the indoor Motto McLean Ice Arena. Suburban rinks around the metro were not checked (Mahoney State Park is in Ashland, not Omaha). Checked 2026-11-21.',
  'MT/Billings':
    'No rink added. The Billings Parks and Recreation Veterans Park page (billingsparks.org/location/veterans/) lists no rink, and site search for "ice rink" returns nothing. The only description of the Veterans Park rink (2609 13th St. W.) found was a KTVQ story from Nov. 2022, too old to cite. Retry the parks site in December or ask Parks (406-657-8371). Checked 2026-11-21.',
  'MT/Butte':
    'Clark Park and The Ribbon at Stodden Park are in, plus the Ramsay rink. Racetrack, People\'s Park, Sesame Street Park and Centerville are parked in _pending.json: the county page gives only cross-streets, and Nominatim finds the streets but not the parks, so the only coordinates on offer are street midpoints. Checked 2026-11-21.',
  'ME/Portland':
    'Deering Oaks, Payson Park, Ludlow Pond and the Riverside Golf Course rinks are in. The city page says its conditions map covers 5 skating ponds but names only those four places; an undated Press Herald piece also names a Breakwater School pond near Nason Corner, which no city page confirms. Checked 2026-11-21.',
  'ME/Bangor':
    'Fairmount Park is in. Radio round-ups also name Broadway, Chapin, Stillwater and Bangor Gardens parks, but the city Parks & Amenities page lists a rink only at Fairmount. Checked 2026-11-21.',
  'ID/Pocatello':
    'No rink added yet. Search summaries say the city’s Parks & Recreation Facilities PDF (pocatello.gov/DocumentCenter/View/3275) lists a winter-only ice rink at Oak St. and Yellowstone Ave. (Westello), but the PDF returns the city’s 404 page, so the listing could not be read. Retry that PDF or ask Parks & Rec (208-234-6232). The nearby Chubbuck rink is a different city. Checked 2026-11-21.',
  'IA/Des Moines':
    'Brenton Skating Plaza and Greenwood Park pond are in. Older round-ups also name MacRae Park and Witmer Park ponds, but the city’s ice-skating page now names only Greenwood and Brenton. Checked 2026-11-21.',
  'IA/Cedar Falls':
    'No rink added. The only city source is the Jan–Mar 2023 Currents newsletter (cedarfalls.com Archive ADID=12691), which says parks staff build an outdoor rink in Gateway Park (Lincoln St & Main St). The Sept. 2025 city Park Book lists no rink at Gateway Park, and no current city page confirms one for 2026–27. Retry the Recreation pages or ask the Rec Center. Checked 2026-11-22.',
  'IA/Iowa City':
    'City Park ponds and Terry Trueblood lake are in. A downtown Ped Mall rink (Iowa City Downtown District) shows up only in undated listings; its thinkiowacity.com page now 404s. Checked 2026-11-21.',
  'CT/New Haven':
    'Ralph Walker Rink (1080 State St.) not added: skate-newhaven.com, its operator, now says Skate New Haven has moved to Wonderland of Ice in Bridgeport, and no city page says who runs the rink in 2026–27 or whether it is open. Checked 2026-11-20.',
  'CT/Stamford':
    'Cohen Skating Center is in. The Rink at Harbor Point (Commons Park) has no page of its own for 2026–27; only undated news listings were found.',
  'CT/West Hartford':
    'Veterans Memorial Skating Rink is indoor (climate-controlled since the 2026 renovation). An undated round-up names pond skating at Beachland, Fernridge and Wolcott parks, but no town page confirms it. Checked 2026-11-20.',
  'CT/Waterbury':
    'No City of Waterbury page lists outdoor ice. A 2022 Waterbury Observer piece mentions a temporary rink at a Hamilton Park event; nothing current. Beware: most "Waterbury outdoor rink" results are Waterbury, Vermont. Checked 2026-11-20.',
  'WI/Milwaukee': 'Only the downtown Slice of Ice rink. Milwaukee County Parks runs others that have not been checked.',
  'WI/Oshkosh':
    'No rink added. Checked 2026-11-23: the city Parks pages (oshkoshwi.gov/parks, Menominee Park Zoo and Events pages, Park Rules) and the 2026 Parks Activity Guide PDF name no outdoor ice; Park Rules mention only the Red Arrow skate park. The 2025 PDFs that described the Menominee Park Zoo lagoon rink (520 Pratt Trail, weekend attendants and free skate rental) now redirect to the homepage, and the Roe Park downtown rink (408 Washington Ave.) appears only in 2021 and Jan. 2025 coverage. Ask Parks (920-236-5080) whether either runs in 2026-27.',
  'WI/Green Bay':
    'The six rinks on the city rink page are in. Atkinson (624 Ethel St.) and Muir (1761 Biemeret St.) facility pages also list an ice rink but are not on the current rink page; not added. The 2026-27 season was not yet posted on 2026-11-23.',
  'IL/Chicago': 'The six Park District outdoor rinks are in. Private and suburban rinks around the city are not.',
  'MI/Detroit':
    'Campus Martius only. Detroit Parks & Recreation was checked 2026-11-23: its department page and the Adams Butzel Complex page name only indoor ice, and the Clark Park page (detroitmi.gov, 4301 W. Vernor Hwy.) lists the park amenities with no rink. The Clark Park outdoor hockey rink, run by the Clark Park Coalition, appears only in news (WDET Feb. 2025, Fox 2), and the coalition site clarkparkdetroit.com did not resolve that day. Find a coalition page for 2026-27 or call the coalition.',
  'MI/Escanaba':
    'No rink added. Enhance Escanaba (enhanceescanaba.org, read 2026-11-23) is raising money for a refrigerated, portable rink with hockey-style walls in Ludington Park, south of the tennis-court lot, to be donated to the city, but the page still calls it proposed. Only a WZMQ headline (Nov. 5, 2026) says it is being installed; the city Recreation page (escanaba.org/parksrec) and the Ludington Park listing name no rink. The city natural-ice rinks have not opened since 2021. Recheck in December or ask Recreation (906-786-4141).',
  'NY/Buffalo':
    'Canalside and Rotary Rink are in. The Riverside (Bud Bakewell) and Cazenovia rinks look like indoor arenas from listings, and the Olmsted Parks Conservancy FAQ names a Hasek’s Heroes rink, but no city or Conservancy page read says what is outdoor. Martin Luther King Jr. Park: the Conservancy park page (bfloparks.org/parks/martin-luther-king-jr-park) lists "one giant splash pad/ice rink" among its amenities but gives no season, hours or operator, and its skating blog posts are from 2017-2018; not added. Checked 2026-11-23.',
  'NY/New York':
    'Six outdoor rinks are in (Wollman, Gottesman, Bryant Park, LeFrak outdoor, Clove Lakes, Rockefeller Center). NYC Parks’ list page calls World Ice Arena its year-round indoor rink, so it is out. The Abe Stark Rink page (nycgovparks.org/facilities/iceskating/1: Coney Island Boardwalk and W. 19th St., Oct. 17, 2026 to Mar. 21, 2027, $14, rental $7) never says outdoor or indoor and it is believed enclosed; not added. Other private rinks were not checked. Checked 2026-11-23.',
  'NY/Lake Placid':
    'The Olympic speed skating oval is in. Mirror Lake skating (cleared rink and track off the public beach, free) is described only by the ROOST tourism site (lakeplacid.com/ice-skating/mirror-lake-winter). The North Elba Park District pages (northelba.villageoflakeplacid.ny.gov/departments/park_/) cover the toboggan chute onto the lake but say nothing about skating, and the Mirror Lake Beach page there is a 404. Find a village or park district notice. Checked 2026-11-23.',
  'NY/Albany':
    'Empire State Plaza (state-run) is in. The city’s only rink, Swinburne Ice Skating Rink (810 Clinton Ave.), is "closed until further notice" per albanyny.gov/2235/Swinburne-Ice-Skating-Rink. Washington Park Lake skating appears only in a 2021 news item (civmix.com); no current city page. Checked 2026-11-23.',
  'NY/Utica':
    'No rink added. The city runs an outdoor rink on Memorial Parkway (220 Memorial Pkwy, per a Lite 98.7 listing), but the newest city page found is last season\'s release (cityofutica.com/newsroom/press-releases/2025/outdoor-ice-skating-rink-on-the-parkway-opens-friday-november-28-2025: opened Nov. 28, 2025, $5 skate, $5 rental). As read on 2026-11-23 the city newsroom has nothing for 2026-27. The city parks page lists an ice rink at the Val Bialas winter sports complex (Roscoe Conkling Park) without saying outdoor or indoor. Retry the newsroom after Thanksgiving. Checked 2026-11-23.',
  'NY/Watertown':
    'No rink added. Watertown Daily Times / NNY360 pieces from 2015-2019 describe an outdoor rink at Casey Park (124 Watertown St.), supervised by a park ranger when weather allows. No city page read mentions it: the Parks & Recreation FAQ (watertown-ny.gov/parksandrecFAQ) covers only the indoor Northern Credit Union Community Arena, and watertown-ny.gov/CaseyPark does not exist. Ask Parks & Rec (315-785-7775) or find a current city notice. Checked 2026-11-23.',
  'NY/Saranac Lake':
    'No rink added. The Civic Center (213 Ampersand Ave.) rink is indoor. Two outdoor rinks are mentioned only by non-operators: a volunteer-maintained rink behind the Civic Center softball field (Historic Saranac Lake wiki) and a Lake Flower rink in front of the waterfront lodge (saranaclake.com tourism story, 2023). The village Parks & Recreation page (saranaclakeny.gov/parks-recreation) lists no rink. Find a village, Civic Center or lodge page for either. Checked 2026-11-23.',
  'NY/Binghamton':
    'No rink added. Local news (WNBF, Dec. 2024) and a Macaroni KID guide describe a free, unsupervised, weather-dependent 90 x 45 ft outdoor rink at the Little League field in Recreation Park (off Seminary Ave.), and a Cheri Lindsey Park rink that did not open in 2024. No city page read mentions either: the Parks & Recreation page and the RecDesk facility list (cityofbinghamton.recdesk.com) have no rink, and the city news list (to 11/06/2026) has nothing on skating. Find a city notice for the 2026-27 season. Checked 2026-11-23.',
  'NY/Schenectady':
    'No rink added. The county Recreational Facility (Ray Wemple Memorial Rink) pages (schenectadycountyny.gov/node/399, /recreation-facility/schedule) never say indoor or outdoor and have nothing past March 2026; it hosts youth and high-school hockey and is believed indoor. The Discover Schenectady River Rink at Mohawk Harbor (outdoor, 60 x 100 ft, opened Dec. 2021) has no current page: discoverschenectady.com/river-rink is a 404. City of Schenectady parks pages were not found. Checked 2026-11-23.',
  'NY/Oswego':
    'No rink added. The city Parks & Recreation page (oswegony.gov/departments/parks_recreation/index.php) lists two city rinks: James P. Cullinan Rink ("Kingsford", 281 W 5th St.), with a 2026-27 open-skate flyer (Sat-Sun from Nov. 28, 4-5:30 and 6:30-8 pm; 11 and under free, 12+ $2, rentals $3), and Anthony J. Crisafulli Rink ("The Fort", Fort Ontario), operated mid-September through April. Neither the city nor the tourism listings say outdoor, covered or enclosed, so neither was added. Confirm with DPW (315-342-8180). Checked 2026-11-23.',
  'NY/Yonkers':
    'Tibbetts Brook Park (Westchester County natural skating) is in. The City of Yonkers site (yonkersny.gov) returned 403 and was not read. The Cross County Center holiday pop-up is a synthetic surface (Patch, Nov. 2025) and the Murray Memorial Skating Center is indoor; neither added. Checked 2026-11-23.',
  'NY/White Plains':
    'No rink added. The city rink is Ebersole Ice Rink in Delfino Park (110 Lake St.); its city facility page (cityofwhiteplains.com/facilities/facility/details/Ebersole-Ice-Rink-40) gives public sessions and rates (adult $12, youth $10, rental $6) but never says outdoor, covered or indoor. Westchester County’s winter page lists no skating at its White Plains parks (Saxon Woods, Maple Moor, Cranberry Lake). Confirm Ebersole’s enclosure with the city (914-422-1390). Checked 2026-11-23.',
  'MN/Duluth':
    'No rink added. Nothing from the city for 2026-27 yet. The newest city page is a Jan. 26, 2026 release opening the Bayfront Park Pleasure Ice Skating Rink and warming house for last season (duluthmn.gov/web-subscriptions/View-press-release/?prid=8288). The skating-rinks page (duluthmn.gov/parks/programs-events/skating-rinks/) and the "winter 2026" rink-hours PDF both return 404; the parks listing has a Rinks filter but loads its results dynamically. DAHA-maintained rinks (Glen Avon, Duluth Heights, Piedmont, Morgan Park) appear only in old hours PDFs. Recheck in December. Checked 2026-11-23.',
  'MN/Rochester':
    'No rink added. The city rink page (rochestermn.gov/activities-parks-culture/ice-rinks/) says only that outdoor skating ended for 2025-26 and to check back for 2026-27; it lists no rinks. The Dec. 2025 news item and the 311 knowledge-base rink articles return 404. Soldiers Field, Southern Woods and the hockey-rink parks appear only in news and tourism pages. Recheck in December. Checked 2026-11-23.',
  'MN/Edina':
    'The 12 neighborhood park rinks and the Wooddale leisure rink are in, from edinamn.gov/1891/Outdoor-Ice-Rinks (2026-27 season). Centennial Lakes Park skating runs on its own schedule and its page was not found on the city site (centenniallakespark.com redirects to edinamn.gov/CentennialLakesPark/, not read); not added. Checked 2026-11-23.',
  'MN/Plymouth':
    'No rink added. The city page (plymouthmn.gov/departments/parks-recreation-/facilities-reservations/warming-houses-and-ice-rinks) says the rinks and warming houses are closed for the season, "See you in December!", and its Regular Rink Hours, Warming House/Rink Sites and Holiday Hours sections are empty; only the closure guidelines remain (weather line 763-509-5205). The Park Finder is an ArcGIS map, not read. The page refuses plain fetches (403) but loads in a browser. Recheck in December. Checked 2026-11-23.',
  'MN/Burnsville':
    'Ten of the eleven rinks on burnsvillemn.gov/455/Outdoor-Ice-Rinks are in, with addresses from each park facility page. Terrace Oaks East is parked in data/rinks/_pending.json (no geocode for the park; only a trail inside it). The page still carries the 2025-26 closure notice and says nothing on sheet counts or which rinks are hockey, except Paha Sapa. Checked 2026-11-23.',
  'MN/Minnetonka':
    'Seven of the eight Minnetonka sites on the city page (2026-27, opens Dec. 19) are in. Boulder Creek Park is parked in data/rinks/_pending.json (geocodes only to Boulder Creek Drive). The page also lists six Hopkins rinks; those were left for the Hopkins entry. Checked 2026-11-23.',
  'MN/Roseville':
    'The John Rose MN OVAL (cityofroseville.com/3560, opens Nov. 14, 2026) and the five neighborhood park rinks with warming houses (cityofroseville.com/1433) are in. The neighborhood page says there is an "additional rink" at Mapleview Park but gives no address or details; not added. That page still carries last season’s Feb. 13 closure and hours. Checked 2026-11-23.',
  'MN/White Bear Lake':
    'Only the Mariner Middle School rink is in, from the school district’s outdoor ice page (communityed.isd624.org). The city’s park pages for Spruce and Podvin parks, which search results say list ice rinks, now return 404 (whitebearlakemn.gov/parksrec/park/...), and the city Facilities directory lists only City Hall and the Public Safety Facility. The district’s other rink (Transition Education Center) is in Hugo, not White Bear Lake. Checked 2026-11-23.',
  'MN/Hibbing':
    'No rink in the dataset yet. hibbingmn.gov/472/Winter lists three free rinks; all three are parked in data/rinks/_pending.json: Greenhaven (the Winter page gives 625 E 37th St, the facility page 400 E 23rd St), Bryan Lake/Jefferson and Brooklyn (intersections only, which do not geocode to the rink). Kelly Lake and Cobb Cook appear only in the 2024/2025 rec guides, not on the current page. Checked 2026-11-23.',
  'MN/Warroad':
    'No rink added. No City of Warroad page for outdoor rinks was found. The Riverbend Skate Path and the Doc’s Harbor Inn rink appear only in tourism (Explore Minnesota, Visit Warroad) and news coverage; the path is volunteer-built along the river and has no single geocodable spot. The outdoor rink behind the Olympic arena is likewise known only from tourism copy. Needs an operator page. Checked 2026-11-23.',
  'MN/Moorhead':
    'Eight of the eleven rinks on moorheadmn.gov/parks-rec/winter-activities/ (2026-27 hours) are in. Riverview Estates, Voll and Davy Memorial are parked in data/rinks/_pending.json: the page gives only map pins, and none of the park names geocode. The page does not say which rinks are hockey rinks except Trails at Stonemill. Checked 2026-11-23.',
  'MN/Eveleth':
    'No rink in the dataset yet. The city’s Northside Skating Shack page (eveleth.gov, Parks and Recreation) gives rink hours (Mon–Fri 4–9 pm, Sat–Sun noon–8 pm) but no address or park, so the rink is parked in data/rinks/_pending.json. The volunteer rink by Franklin Elementary appears only in Minnesota Hockey Magazine; the Hippodrome (413 Pierce St.) is indoor. Ask the city (218-744-7444) where Northside is. Checked 2026-11-23.',
  'MN/Bemidji':
    'No rink added. The city’s outdoor rinks page (ci.bemidji.mn.us/?sec=3bfd1972-47c4-4dec-bf2e-0ae290902392) returns 404, and the Parks & Trails page (ci.bemidji.mn.us/parksandtrails) has nothing on rinks. Nymore Park (Wilson Ave SE) and City Park (23rd St NW), each with a hockey rink, a pleasure rink and a warming house, appear only on Visit Bemidji and in old Lakeland PBS stories. Find a current city page or call Parks & Trails (218-333-1861). Checked 2026-11-23.',
  'MN/Grand Rapids':
    'No rink added. The city’s Yanmar Arena & Parks page (cityofgrandrapidsmn.com/center) says only that parks include "outdoor hockey and skating facilities"; its City Parks link is an ArcGIS StoryMap with no rink list. Forest Lake/YMCA and the IRA Civic Center covered rink appear only in a 2021 capital plan and tourism copy (Visit Grand Rapids, Explore Minnesota). Needs a city rink list; Parks & Recreation 218-326-7604. Checked 2026-11-23.',
  'ON/Toronto':
    'All 54 outdoor artificial rinks and trails on the city’s Drop-in Skating list are in. Missing: the volunteer natural ice rinks. toronto.ca natural-ice-rinks still showed the 48 approved for 2025/26 on 2026-11-24 and said the 2026/27 list is due late November or early December; add them from that list. Boards are unknown everywhere (no city page read says), and eight location pages gave no sheet count. The Harbourfront Centre rink is not a city rink and was not checked.',
  'ON/Ottawa':
    'The four refrigerated rinks are in (ottawa.ca, Refrigerated ice surfaces, 2026-11-24). Missing: every neighbourhood rink. The Outdoor rink locations page is an interactive map and table that did not render on 2026-11-24, and the other copy is the open data download, which is not to be bulk imported. The Rideau Canal Skateway (NCC) was not checked.',
  'ON/Mississauga':
    'The four city-run refrigerated rinks are in. Missing: the volunteer natural rinks. The city’s outdoor ice rinks page (2026-11-24) names none of them and sends people to its Find a Park tool; applications for 2026/27 were still open.',
  'ON/Brampton':
    'Fifteen of the sixteen rinks on the city’s Outdoor Skating page are in. Amore Italian Park (70 Halliford Pl.) is parked in data/rinks/_pending.json: not in OpenStreetMap. The page also mentions volunteer community rinks in neighbourhood parks but lists none.',
  'ON/Hamilton':
    'Three of the four city-staffed rinks are in; Freelton Community Park is parked in data/rinks/_pending.json (not in OpenStreetMap, no address given). Missing: the volunteer community rinks. hamilton.ca/outdoorice (2026-11-24) still listed 41 parks from 2025-26, when volunteers had until Jan 5, 2026 to sign up; add them once the 2026-27 list is posted. Kind is unknown: the page never says how the ice is made.',
  'ON/Vaughan':
    'Six of the nine outdoor rinks and trails on vaughan.ca Outdoor Rinks (read 2026-11-25 in the browser; a plain fetch got HTTP 403) are in. Father E. Bulfon and Vellore Village community centre rinks and the Cortellucci Square skating trail are parked in data/rinks/_pending.json: none is in OpenStreetMap by name, and the page gives no address for the two centres (300 Maplecrete Rd. comes back as the whole street). The page does not say how the ice is made or which rinks have boards; it was showing last season as closed.',
  'ON/Kitchener':
    'The City Hall and Victoria Park rinks (kitchener.ca/skating) and 25 of the 27 neighbourhood rinks on kitchener.ca/outdoorrinks are in (2026-11-25). Ludolph Park and Max Becker Commons are parked in data/rinks/_pending.json: the city gives only an intersection and neither park is in OpenStreetMap. Three new 2026-27 locations (Eden Oak Park, Greengable Park, Tremaine Park) were still recruiting volunteers and are not added. Kind is unknown: no page says how the ice is made.',
  'ON/Waterloo':
    'The Public Square rink and 20 of the 24 park rinks on waterloo.ca Find an outdoor skating rink (2026-11-25) are in. St. Moritz, Stillmeadow, Westwind and Joseph J Voisin parks are parked in data/rinks/_pending.json: not in OpenStreetMap by name, and the page gives no addresses. Boards are unknown: the page does not say which rinks have them.',
  'ON/Guelph':
    'All 25 community rinks on guelph.ca Outdoor Community Ice Rinks are in (read 2026-11-25; its status list was last updated Mar 6, 2026). Missing: the Market Square rink at City Hall. The Market Square page (guelph.ca/living/arts-and-culture/market-square/) mentions skating but says nothing about the rink that could be cited. Kind is unknown: no page says how the ice is made.',
  'ON/Windsor':
    'Both city rinks on citywindsor.ca/residents/recreation/Skating are in: Lanspeary Lions (1250 Langlois Ave.) and the refrigerated City Hall Square rink (read 2026-11-26). Charles Clark Square closed for good in 2022. Missing: nothing listed, but no page says how the Lanspeary ice is made or whether either rink has boards or allows shinny.',
  'ON/Oakville':
    'The two refrigerated rinks (Trafalgar Park, Wallace Park) and 10 of the 12 town-maintained unrefrigerated rinks on oakville.ca Outdoor Ice Rinks are in (read 2026-11-26, still showing last season closed). George Savage Park and Old Abbey Lane Park are parked in data/rinks/_pending.json: neither park is in OpenStreetMap by name and both addresses come back as the whole street. Resident-run neighbourhood rinks are not listed by the town. Boards and price are unstated for the neighbourhood rinks.',
  'ON/Burlington':
    'The Rotary Centennial Pond is in (burlington.ca skating page and facility page, read 2026-11-26). Missing: the Cogeco Neighbourhood Rink Program volunteer rinks. The city installs boards and liners for them in city parks but publishes no names or locations; 2027 applications close Dec. 1, 2026. The pond page never says whether the ice is refrigerated.',
  'ON/Richmond Hill':
    'All four sites on richmondhill.ca Outdoor Skating are in (Richmond Green skate trail, Bayview Hill rink, Mill Pond, Lake Wilcox), read 2026-11-26 while the page still showed the 2025-26 season. Older city news releases mention rinks at Rouge Crest, Crosby and Town parks; the current page does not list them, so they were not added. The page does not say how the trail and Bayview Hill ice is made.',
  'ON/Barrie':
    'All eight city rinks on barrie.ca/rinks and 11 of its 12 volunteer rinks are in (read 2026-11-26). The volunteer list is the 2025/26 one, as the 2026/27 agreements were not yet posted; refresh it when they are. Veteran’s Woods Park is parked in data/rinks/_pending.json: not in OpenStreetMap by name, and 411 Veteran’s Drive comes back as the whole street. No page says which rinks have boards.',
  'ON/Kingston':
    'Springer Market Square and 15 of the 16 other rinks are in, from the city map embedded on cityofkingston.ca Outdoor Rinks Map and Status (layer last edited 2026-03-21) and the Arenas and Rinks page (read 2026-11-26). John Brewer Community Outdoor Rink (3513 Brewers Mills Rd) is parked in data/rinks/_pending.json: the address does not geocode. Boards: only the community rinks are said to get them (from the city), and their size is not given. Hockey or pleasure use is unstated everywhere.',
  'ON/Greater Sudbury':
    'The Queen’s Athletic Skating Oval, the Ramsey Lake Skating Path and 31 of the 56 neighbourhood rinks on greatersudbury.ca Neighbourhood Rinks are in (read 2026-11-26, still showing last season closed). The other 25 are parked in data/rinks/_pending.json: the city gives most of them only a street name, and their parks are not in OpenStreetMap by name. A street midpoint is not a rink, so each needs a park name OSM knows or a civic address. The page gives no price and does not say which rinks have boards.',
  'ON/Thunder Bay':
    'Prince Arthur’s Landing and 19 of the 30 other sites on thunderbay.ca Arenas and Outdoor Skating are in (read 2026-11-26), as 27 records: a site with boarded rinks and an unboarded "pond" is two. Parked in data/rinks/_pending.json, 15 records: Vickers Park trail, Carrick, James St Playfield, North End CC, Tarbutt, Wayland, West End, Castlegreen CC, John Jumbo CC, Dease and Parkdale. Their parks are not in OpenStreetMap by name and the addresses come back as whole streets or not at all. The page never says how the ice is made or what it costs.',
  'ON/Sault Ste. Marie':
    'Five of the six sites on saultstemarie.ca Outdoor Skating Rinks are in (read 2026-11-26, still last season closed). The Art Jennings Speed Skating Oval (260 Elizabeth St.) is parked in data/rinks/_pending.json: not in OpenStreetMap by name, and the address comes back as the whole street. The city calls some of its sites "boarded" but does not say which; no page gives a price or how the ice is made.',
  'ON/North Bay':
    'Four of the 12 sites on northbay.ca Outdoor Rinks are in (Circle Lake, Graniteville, and the Lee Park pond area and trail; read 2026-11-26). The other eight rinks (Greenhill, Kinette, Caldwell-Ellam, West Ferris Lions/Massey, Police, Riverbend/Kerr, Birchaven/Sage, Veronica) are parked in data/rinks/_pending.json: the page gives no addresses and none of the parks is in OpenStreetMap by name. A civic address for each would finish the city.',
  'ON/Timmins':
    'Four of the five sites on timmins.ca Outdoor Ice Rinks are in (read 2026-11-26). Roy Nicholson Park is parked in data/rinks/_pending.json: not in OpenStreetMap by name and no address given. The page says nothing about how the ice is made, boards, price or hours beyond "open dates are determined by weather".',
  'ON/Peterborough':
    'Quaker Foods City Square and 10 of the 11 neighbourhood rinks on peterborough.ca Outdoor Skating are in (read 2026-11-26). The neighbourhood list is the 2025-26 one; refresh it when the 2026-27 list is posted. Nicholls Place (799 Nicholls St.) is parked in data/rinks/_pending.json: the address comes back as the whole street. The city does not maintain ice on the Lift Lock Canal. No page says which rinks have boards.',
  'ON/Oshawa':
    'No rink added. The city has run natural outdoor rinks at Delpark Homes Centre (1661 Harmony Rd. N.) and Stone Street Park by the South Oshawa Community Centre (1455 Cedar St.), but every city page that described them (oshawa.ca Outdoor Skating, Recreation Facility Status, /OutdoorRinks) returned 404 on 2026-11-26 after a site relaunch, and the new Hockey and Skating and Leisure Skating pages cover only indoor arenas. Those two rinks are known only from news stories, which are not a source. Add them once the city republishes an outdoor rinks page; Service Oshawa 905-436-3311.',
  'ON/Whitby':
    'No rink added. whitby.ca Skating Schedules and Arenas (read 2026-11-26) covers only the indoor arenas, and no current town page lists an outdoor rink. Natural rinks at Brooklin Memorial Park (tennis courts) and Peel Park (lacrosse box) appear only in 2021-22 news stories and a Durham Region tourism list; a Nov. 2024 council item plans a refrigerated outdoor rink or trail at Cullen Park, Brooklin Memorial Park or the waterfront. Recheck when the town posts an outdoor skating page.',
  'ON/Ajax':
    'Pat Bayly Square (55 Bayly St. W.) is in, from ajax.ca Public Skating & Ice Schedules (read 2026-11-26, still showing the 2025-26 season closed). It is the only outdoor rink that page names. The page does not say how the ice is made or what it costs; an older town release about the rink answered 403 and was not read.',
  'ON/St. Catharines':
    'No rink added. stcatharines.ca Community Outdoor Ice Rinks (read 2026-11-26) describes the volunteer program (up to six boarded rinks, one per ward, Dec. 1, 2026 to Mar. 31, 2027) but names no 2026-27 locations; applications closed Nov. 6 and groups are told two weeks later. Past sites (Partridge, Bogart Street, St. Patrick’s, Walker’s Creek and Port Dalhousie Lions parks) appear only in city news releases that now return 404 and on a tourism site. Add the rinks when the city posts this season’s list.',
  'ON/Niagara Falls':
    'Six of the seven parks on niagarafalls.ca Outdoor Rinks (read 2026-11-26) are in. Robert F. Keighan Park (8030 Beaverton Blvd.) is parked in data/rinks/_pending.json: not in OpenStreetMap by name and the address comes back as the whole street. The page does not say which rinks have boards.',
  'ON/Brantford':
    'Harmony Square and 21 of the 23 neighbourhood rinks on brantford.ca Neighbourhood Ice Rinks (read 2026-11-26) are in. Devon Down Park (70 Abigail Ave.) and Lincoln Square (47 Lincoln Ave.) are parked in data/rinks/_pending.json: not in OpenStreetMap by name and the addresses come back as whole streets. The city says some parks have a second, hockey sheet but not which, and gives no price or boards for any rink; Harmony Square’s page does not say how its ice is made.',
  'ON/Belleville':
    'Victoria Park is in, one of the two city-maintained skating areas on belleville.ca Outdoor Winter Activities (read 2026-11-26). West Zwick’s Park is parked in data/rinks/_pending.json: OpenStreetMap has only Zwick’s Island Park, the page does not say which side that is, and it gives no address. Missing: the volunteer rinks of the Parkland Natural Ice Rink Program; the program page names no locations, and the winter page says only that community rinks "may operate" at parks such as Brimley Park. No page says which sheets have boards or what they cost.',
  'ON/Huntsville':
    'No rink added. huntsville.ca Skating and Shinny (read 2026-11-26) covers only indoor skating at the Canada Summit Centre. The town’s Lions Lookout rink (Forbes Hill Dr.) is known from its 2023 budget ("Lion’s Lookout skating rink pilot") and a town facility listing at facilities.huntsville.ca, which did not load on 2026-11-26 (connection refused in the browser and to curl). The Kinsmen Park and River Mill Park rinks appear only in news and tourism copy. Read the facility page and add Lions Lookout when it loads.',
  'ON/Kenora':
    'The city says there are "many outdoor skating rinks" (Ice and Skating Programs, read 2026-11-26) but names one: the Central Park rink on the Parks page, which is parked in data/rinks/_pending.json because the park is not in OpenStreetMap by name and neither its corner (Eighth Ave. S. and Park St.) nor the community club address geocodes. Missing: the Rideout and Evergreen community club rinks, named only in a planning background report; the Community Clubs page lists the clubs but not their rinks.',
  'ON/Milton':
    'No rink added. milton.ca/NeighbourhoodRinks (read 2026-11-26) says 2026-27 applications are closed but names no locations, and the 2025-26 notice that listed three rinks (Campbellville Old Ball Park, 105 Campbell Ave. E., and two more) returns 404 after a site relaunch. Add this season’s rinks when the town posts them; Recreation 905-864-4132.',
  'QC/Montréal':
    'In: 37 places the city writes about on a page of its own (six Bleu Blanc Bouge rinks, the other refrigerated ice, the large parks, and the Anjou, Villeray–Saint-Michel–Parc-Extension, Montréal-Nord and Ville-Marie lists), with sheets from montreal.ca/conditions-des-patinoires-exterieures. Parc de Spalding is parked. Missing: the rest of that page’s 154 places (232 entries). It is the public face of the city’s open data feed, so taking it whole is the bulk-import decision docs/BUILDING.md leaves to a person; borough pages for Verdun, LaSalle, Lachine, Pierrefonds-Roxboro, RDP-PAT, Outremont and others would source more one at a time. TOHU’s own rink page did not load in full. Checked 2026-11-25.',
  'QC/Québec':
    'All six borough lists (updated October 2026) are in. The plains of Abraham refrigerated ring is parked: not in OpenStreetMap and no address given. The lists do not say which rinks have boards, and the per-rink pages (patinoires_exterieures_fiche.aspx) now return 404. It is not clear which sheet at Parc Bon-Pasteur is the covered refrigerated rink. Checked 2026-11-25.',
  'QC/Laval':
    'Fifty-three of the 54 places on laval.ca’s outdoor rinks page are in (still headed 2025-26; Centre de la Nature is two records). Left out: Berge des Baigneurs (13, rue Hotte), closed for works. The page gives no price except at Centre de la Nature. Recheck when the 2026-27 edition is posted. Checked 2026-11-25.',
  'QC/Gatineau':
    'Every rink on the city’s refrigerated, boarded/unboarded, public, ring, community and neighbourhood pages is in. Missing: the ruisseau de la Brasserie rink (its page said information was not available) and Lac-Beauchamp (named on the main page, on no list). The main page counts 83 rinks; the lists, still showing March 2026 status, hold fewer. Checked 2026-11-25.',
  'QC/Longueuil':
    'Twenty-one of the 24 sites on the winter page’s embedded list (2025-26) are in. Parc Catherine-Primot, Parc Laviolette and Parc de Normandie are parked: no addresses given and none in OpenStreetMap. The city does not say how the ice is made, nor which rinks have boards beyond its four-season list. Checked 2026-11-25.',
  'QC/Saguenay':
    'Forty-four of the 49 sites on ville.saguenay.ca Patinoires extérieures are in (read 2026-11-26), with the 2025-26 hours from loisirs.saguenay.ca. Parked in data/rinks/_pending.json: Sainte-Anne, Trois-Paliers, Pie X, the Shipshaw centre multiservice and the Parc du 150e ring; the addresses come back as whole streets or not at all and the parks are not in OpenStreetMap by name. The city does not say which rinks have boards, how the ice is made or what it costs; the Bleu Blanc Bouge rink at the Patro de Jonquière is not called refrigerated on the page, so it is unknown.',
  'QC/Lévis':
    'Thirty-seven of the 40 sites in the city’s place finder (patinoires extérieures, pages updated October 2026) are in, the refrigerated Champigny trail among them. Parked in data/rinks/_pending.json: Parc des Outardes, Parc de la Prairie (only "rue Arlette-Fortin" given) and Parc du Capitaine-Tanguay; not in OpenStreetMap by name and the addresses do not place. The city never says how the ice is made or what it costs. Checked 2026-11-26.',
  'QC/Trois-Rivières':
    'Twenty of the 24 entries on v3r.net Patinoires extérieures (updated 2026-11-17) are in, placed by park name because the page gives no addresses. Parked in data/rinks/_pending.json: Corbeil, the Jean-Guy Talbot pond and the école Le P’tit Bonheur rink. Missing: the rink and ice trail at Parc de l’île Saint-Quentin, which the city leaves to the park’s own site (not read). The page does not say which rinks have boards, nor any price. Checked 2026-11-26.',
  'QC/Terrebonne':
    'Eleven parks are in: the ones the city’s outdoor rinks page names in its 2025-26 table of surfaces kept and dropped, and the three asphalt pads it floods. Parc Gérôme is parked (not in OpenStreetMap). Missing: the rest of the 43 surfaces (28 boarded rinks, 3 rings, 12 trails), which are listed only on cartographie.ville.terrebonne.qc.ca/patin-exterieur, an ArcGIS map switched off between seasons ("Hors saison", checked 2026-11-26). Recheck once it opens in late December. The Île-des-Moulins pond and skating trail belong to La nouvelle société, not the city, and were not read.',
  'QC/Drummondville':
    'Sixteen of the 18 sites are in: the two refrigerated rinks and two ice trails from their own city pages, and 12 of the 14 boarded rinks in the layer behind the city’s rink map, which the outdoor rinks page sends skaters to (read 2026-11-26). Frank-Gougeon (116, rue des Lilas) and Joly (400, rue Joly) are parked in data/rinks/_pending.json: neither address places and neither rink is in OpenStreetMap by name. The city gives no price for any rink and does not say how the neighbourhood ice is made.',
  'QC/Saint-Jérôme':
    'Twelve of the 13 sites on vsj.ca Patinoires extérieures (read 2026-11-26) are in, with the Bleu Blanc Bouge rink from its own page. The École secondaire des Studios rink is parked in data/rinks/_pending.json: the city gives no address and the school is not in OpenStreetMap by name. The page counts "un anneau de glace et 14 patinoires" but its list holds fewer sheets; nothing on how the ice is made except at Bleu Blanc Bouge.',
  'QC/Blainville':
    'Eleven of the 12 parks in the city’s interactive map category "Patinoires et anneaux de glace" are in, from each park’s map page (read 2026-11-26; the arenas-and-rinks page itself names no outdoor rink). Parc d’Alençon (1330, rue d’Alençon) is parked in data/rinks/_pending.json: the address comes back as the whole street and the park is not in OpenStreetMap by name. No price and nothing on how the ice is made.',
  'QC/Saint-Hyacinthe':
    'Parc Casimir-Dessaulles and Parc Les Salines are in, from st-hyacinthe.ca Patinoires (read 2026-11-26). The five permanent multisport rinks it names (David-Savard, Michel-Archambault, Bruno-Gervais, Saint-Joseph, Saint-Thomas-d’Aquin) are parked in data/rinks/_pending.json: no addresses, not in OpenStreetMap by name. Missing: the boarded rink and free-skating surface each neighbourhood recreation corporation builds every winter; the page says they exist and are free but not where, and the corporations’ own sites were not read.',
  'QC/Victoriaville':
    'Sixteen of the 17 sites on victoriaville.ca Patinoires et sentiers glacés are in (read 2026-11-26): 11 of the 12 park rinks, the Mgr-Grenier and Vélogare ice trails, and the refrigerated rink and natural ring at Terre-des-Jeunes. Parc du Curé-Larue is parked in data/rinks/_pending.json: no address given and not in OpenStreetMap by name. The page says there are 3 ice rings but not which; nothing on boards or ice-making at the park rinks.',
  'QC/Rouyn-Noranda':
    'Eight of the 21 rinks on rouyn-noranda.ca Arénas et patinoires are in (read 2026-11-26; its table was last updated Apr. 5, 2026, so recheck it for this season). The other 13 are parked in data/rinks/_pending.json: Montée du Sourire, Olivier, St-Luc, Lac-Dufault, Granada Éric-Desjardins, McWatters, Arntfield, Beaudry, Bellecombe, Cadillac, D’Alembert, Destor and Rollet. For those the city gives only a street, and the geocoder returns the street, a village centre or nothing. The page has a "Voir sur la carte" map that may give usable locations. No price, and nothing on ice-making except that Lac Osisko is lake ice.',
  'QC/Val-d’Or':
    'Seven of the 14 outdoor rinks on ville.valdor.qc.ca/patinoire are in (read 2026-11-26). Parked in data/rinks/_pending.json: the Bleu Blanc Bouge rink (1350, 6e Rue comes back as the whole street), the pente de ski, Jacola, secteur Lemoine, Val-des-Bois, Sullivan and Louvicourt (the city gives a street or corner only). Missing: the Agnico Eagle ice trail at the Forêt récréative, whose own site was not read. Nothing on boards, price or ice-making at the neighbourhood rinks.',
  'QC/Magog':
    'The ice trail and all five city rinks on ville.magog.qc.ca Sentier glacé, patinoires et glissades are in (read 2026-11-26; conditions last updated Mar. 7, 2026). The neighbourhood Patinoire du Ruisseau is parked in data/rinks/_pending.json: the city links only a Google Maps short link and it is not in OpenStreetMap. Nothing on boards, ice-making or price at the rinks.',
  'QC/Westmount':
    'Five of the six park rinks on westmount.org Patinoires et hockey are in (read 2026-11-26, last season closed Mar. 20, 2026). Parc Staynor is parked in data/rinks/_pending.json: no address given and not in OpenStreetMap by name. The page says nothing on boards or how the ice is made.',
  'QC/Sept-Îles':
    'Ten of the 13 rink sites on septiles.ca Patinoires et glissades are in (read 2026-11-26; the table was last updated Mar. 24, 2026, all closed for the season, so recheck it for this one). Parked in data/rinks/_pending.json: Parc Mathieu-Rousseau and the Gallix community centre (no address, not in OpenStreetMap by name) and Stade Holliday (OpenStreetMap has two Parc Holliday places a kilometre apart and the city does not say which). The page gives no addresses, hours, price or anything on ice-making. Slide-only sites are left out.',
  'BC/Kelowna':
    'Stuart Park is in, from the city’s park page read in a browser (kelowna.ca answers 403 to a direct fetch); it still showed last season’s Feb. 27 closing on 2026-11-25. Missing: the neighbourhood rinks, which that page says may open later in the season but does not name, and which the city’s site search did not list. Checked 2026-11-25.',
  'BC/Prince George':
    'Every rink on the city’s skating page and its rink dashboard is in except Blackburn Park, parked in data/rinks/_pending.json (not in OpenStreetMap, whole road for the address). The two lists disagree: Harry Loder and Pinecone are only on the page (headed tentative), Nusdeh Yoh only on the dashboard; the community associations page says 28 rinks, the two lists hold 26. No page says which rinks have boards or lights. The oval is placed at the CN Centre it sits behind. Checked 2026-11-25.',
  'BC/Kamloops':
    'The city’s Riverside Park loop is in. Missing: the volunteer rinks. Tourism Kamloops names Westsyde Centennial, Juniper, Thompson, Valleyview Centennial, Len Haughton and Pineview Valley parks and says they are not always operational, with no other detail; no city page read lists them. Needs an operator page (City parks, or the neighbourhood associations). Checked 2026-11-25.',
  'BC/Cranbrook':
    'Baker Park and Idlewild Lake are in, from the city’s park pages, two 2025 city releases and Visit Cranbrook. Pop Price Park is parked in data/rinks/_pending.json (not in OpenStreetMap, Briar Avenue is a whole street), as is the Wasa Lions’ Pete Vereshagen rink (the same, and no operator page since 2014). Boards and price are not given for the city rinks. Left out: Elizabeth, Jim Smith, Wasa and Monroe lakes, which Visit Cranbrook says may or may not be cleared. Checked 2026-11-25.',
  'BC/Golden':
    'Three of the town’s five rinks are in (golden.ca outdoor skating rinks page, the park pages, Tourism Golden, read 2026-11-25): Mount 7 Rec Plex, Keith King Memorial Park and Alexander Park. Dogwood and Canyon Ridge parks are parked in data/rinks/_pending.json: neither is in OpenStreetMap and the town gives no usable address. The town does not say how the ice is made or what it costs.',
  'BC/Smithers':
    'The town’s one outdoor rink (smithers.ca/outdoorrink, 1415 Court Street, read 2026-11-25) is parked in data/rinks/_pending.json: the address comes back as the whole street and the rink is not in OpenStreetMap. Needs a usable pin; nothing else is missing.',
  'BC/Quesnel':
    'Tourism Quesnel’s skating page names two rinks, Lewis Drive (West Village) and the Bouchie Lake Community Hall; both are parked in data/rinks/_pending.json, with no address that geocodes. No quesnel.ca rink page was found and the 2018 city release on the Lewis Drive rebuild answered 404 on 2026-11-25. Needs a city page and a pin.',
  'BC/Dawson Creek':
    'The city’s parks and arenas pages name no outdoor ice (checked 2026-11-25). Tourism Dawson Creek points to The Ark Christian Youth Centre’s free volunteer rink (8265 219 Rd), which is written up but parked in data/rinks/_pending.json: neither the centre nor the address is in OpenStreetMap.',
  'BC/Fernie':
    'No rink added. The old outdoor rink by the Aquatic Centre last ran Jan. 25 to February 2026 and its site is being built on. On Aug. 25, 2026 council approved a lease for the Fernie Outdoor Rinks Society to build a new one at 250 Pine Avenue (city notice, Aug. 26); fernie.com says a temporary natural ice rink is planned for 2026-27, but nothing read says it has been built. The city’s Outdoor Community Rink page still shows the 2024-25 closure and discourages skating on Maiden Lake and Annex Pond. Recheck in January. Checked 2026-11-25.',
  'AB/Calgary':
    'The city’s own eight rinks are in (calgary.ca outdoor skating rinks), and three of the Adopt-a-Rink locations. The other 58 Adopt-a-Rink addresses are parked in data/rinks/_pending.json: OpenStreetMap has few Calgary house numbers. They are pleasure skating only, no hockey, and on 2026-11-25 the city said flooding outdoor rinks is not permitted under Stage 4 water restrictions. Missing: the community associations’ own rinks, which is where the hockey is; the city lists none and points to each association. Olympic Plaza and Barb Scott Park are not on the current list. Checked 2026-11-25.',
  'AB/Edmonton':
    'The seven city-operated places on the city’s outdoor ice page are in. Missing: the community league rinks (the city sends people to the efcl.org league directory, an interactive search that gave no rink list on 2026-11-25; the open data rink file is not to be bulk imported). Hawrelak Park is in the city’s facility notifications list but not on the ice page, so it was not added. The Castle Downs and Jackie Parker park pages linked from it return 404. Kind is unknown: the page never says how the ice is made. Checked 2026-11-25.',
  'AB/Red Deer':
    'Thirty-six of the 41 skateable places on the city’s Outdoor Skating page are in. Ironstone, Johnstone Crossing, Johnstone Park, Laredo and Woodlea are parked in data/rinks/_pending.json (address or intersection does not geocode). Anders on the Lake and West Lake are left out: the city closes both as storm ponds. No page says which rinks are lit or have nets, or gives a price. Checked 2026-11-25.',
  'AB/Lethbridge':
    'The four designated skating areas are in (the two Legacy Park ponds as one record). Missing: the Festival Square rink downtown. The city’s announcement now returns 404, downtownlethbridge.com served a 403, and the last dated report found is January 2024, so nothing says it runs in 2026-27. Checked 2026-11-25.',
  'AB/Medicine Hat':
    'Ten of the 14 skating surfaces on the city’s Skating & Shinny page are in. Kiwanis Central, Palliser, Celebration and Southridge parks are parked in data/rinks/_pending.json (not in OpenStreetMap by name, and no usable address). The city’s facility pages (facilities.medicinehat.ca), which a search listing says give sizes and lights, had an expired certificate on 2026-11-25 and were not read. Viterra Park is placed at the middle of a large park.',
  'AB/Grande Prairie':
    'Six of the eleven rinks on the city’s Outdoor Rinks table are in. Hillside, the MCC Skating Oval, Alexander Forbes, Muskoseepi Pond and the Aquatera Community Skating Oval (not city run) are parked in data/rinks/_pending.json: whole-street hits or not in OpenStreetMap by name, and Muskoseepi Park is too big to stand for its pond. The table gives lights and whether hockey is allowed, never boards or a price. Checked 2026-11-25.',
  'AB/Airdrie':
    'Four of the fourteen named rinks are in (Fletcher, Plainsmen Arena/Jensen Park, Town and Country Centre, Chinook Winds). The other ten are parked in data/rinks/_pending.json: most are named only by a street or a green space at a corner, and the street comes back whole. Missing: the three natural ice surfaces the city counts, which its map marks but the page never names. No price given. Checked 2026-11-25.',
  'AB/Sherwood Park':
    'Nine of the seventeen Sherwood Park sites on Strathcona County’s Outdoor skating page are in. Brentwood, Davidson Creek, Estates Sports Park, Fountain Creek, Helen Lavender, Heritage Hills, Mills Haven and Sherwood Heights are parked in data/rinks/_pending.json (only the neighbourhood, a street or nothing comes back). The county’s nine rural sites (Ardrossan, South Cooking Lake and others) are not on the place list and were not added. No price or ice-making method given. Checked 2026-11-25.',
  'AB/Spruce Grove':
    'Six of the ten surfaces on the city’s Ice Surfaces - Outdoor page are in. Aspenglen and Lakewood rinks and the Fairway and Westview (Woodside Park) leisure ice are parked in data/rinks/_pending.json: whole-street hit or not in OpenStreetMap by name. Checked 2026-11-25.',
  'AB/Fort McMurray':
    'No rink added. The municipality points to its parks map for rink locations, and every rink page sits on facilities.rmwb.ca, which no longer resolves in DNS (checked 2026-11-25). The only list-like source read was a Dec. 12, 2024 news post with no rink names. Needs the current rmwb.ca rink list.',
  'AB/Leduc':
    'Six of the ten surfaces on the city’s Outdoor Ice Surfaces page are in, placed with the city’s map. Telford Skating Oval, the golf club oval, Black Stone Rink and Southfork Rink are parked in data/rinks/_pending.json (not in OpenStreetMap by name, or only a lake or golf course too big to stand for it). The page does not say how the ice is made or what it costs. Checked 2026-11-25.',
  'AB/Okotoks':
    'Ten of the fourteen rinks on the town’s status map (the Outdoor Rinks layer behind its Outdoor Rinks & Toboggan Hills page) are in. Cedar Grove, Drake Landing Gardens, Hunters Glen and D’Arcy Ranch are parked in data/rinks/_pending.json: the address comes back as the whole street and the park is not in OpenStreetMap by name. The town does not say how the ice is made, which rinks have boards, or what it costs. Checked 2026-11-25.',
  'AB/Cochrane':
    'Mitford Pond is in. Tim Bannister Memorial Outdoor Rink (324 Ross Ave, the whole avenue comes back) and Fireside Rink (no address given) are parked in data/rinks/_pending.json. The town gives no price. Checked 2026-11-25.',
  'AB/Canmore':
    'Four of the seven surfaces on the town’s Rinks page are in (Rundle Crescent, Peaks Park, Larch, The Pond). Cougar Creek (only a bus stop named for it geocodes), Three Sisters Sports Complex and Spring Creek Pond (whole-street hits) are parked in data/rinks/_pending.json. No price is given, and the open or closed flags were still last season’s. Checked 2026-11-25.',
  'AB/Lake Louise':
    'The Chateau’s lake rink is in, from the hotel’s own pages. Missing: the outdoor rink at the Lake Louise Sport and Recreation Centre on Village Road. The Improvement District No. 9 recreation page read does not describe it and no centre page was found; only tourism guides do. No price was read for the lake rink. Checked 2026-11-25.',
  'AB/Jasper':
    'Pyramid Lake and Lac Mildred are in, from Parks Canada’s Jasper skating page. The municipality’s two outdoor rinks, Robson Park and Lions Park, are parked in data/rinks/_pending.json: it names them with no address or detail, and neither park is in OpenStreetMap by name. Checked 2026-11-25.',
  'AB/Camrose':
    'Nine of the eleven surfaces on the city’s Outdoor Rinks page are in, both Mirror Lake surfaces among them. Rotary Youth Centre ("4517 54 Street" comes back as the whole street) and Valleyview South (address not found, playground not in OpenStreetMap) are parked in data/rinks/_pending.json. The page says some rinks have nets but not which, and its status column still showed last February’s closures. Checked 2026-11-25.',
  'AB/Chestermere':
    'No rink added. The city’s Winter Recreation page (chestermere.ca/1128), which a search listing says names its on-land and on-lake rinks, served an expired TLS certificate on 2026-11-25 and was not read. Needs that page read once the certificate is fixed.',
  'AB/Fort Saskatchewan':
    'Four of the thirteen outdoor surfaces on the city’s Indoor Arenas & Outdoor Rinks page are in (Mowat, Peter Ream, Pryce Alderson, Sienna). The WRE skating loop, RCMP and Lesley Macmillan boarded rinks and six snowbank rinks are parked in data/rinks/_pending.json: the parks are not in OpenStreetMap by name and the page gives intersections or whole streets. No price is given. Checked 2026-11-25.',
  'MB/Winnipeg':
    'Every pond and pleasure rink on the city’s winter skating page (legacy.winnipeg.ca PleasureRinks.stm, dated March 24, 2026, all still marked closed) is in except Bridgwater Lakes, Shoreham Bay and Parc Trottier, parked in data/rinks/_pending.json with the CN Stage rink and the river trail at The Forks. Missing: the community centres’ rinks, which is where the hockey boards are; the city lists none and points to each centre. "Free" and "flooded" come from city stories of 2023 and 2025, not the list. Checked 2026-11-25.',
  'MB/Brandon':
    'Five places are in. Central, Green Acres, Westridge and the Skating Oval are parked in data/rinks/_pending.json (whole street, or no house number, in OpenStreetMap). North End is in as unverified: the athletic fields page lists its two lit rinks, the outdoor ice rinks page does not. Boards and lights at East End and West End are unknown, and no price is given except at the oval. Checked 2026-11-25.',
  'MB/Portage la Prairie':
    'Koko Platz is in from the club’s own pages, and Red River College and North Memorial School are in as unverified: the only city page naming the four city rinks is a January 2024 notice. Prosvita Park and McKay Playground (the park was rebuilt in late 2025) are parked in data/rinks/_pending.json. Koko Platz’s site says the 2021 fire left the community with no outdoor skating, which does not fit four city rinks. Recheck city-plap.com news in December. Checked 2026-11-25.',
  'MB/Winkler':
    'Three of the four rinks on playwinkler.ca/outdoor-rinks are in; Snowdrop Drive is parked in data/rinks/_pending.json (street only). The city’s older page (cityofwinkler.ca/p/winkler-arena-outdoor-rinks), which a search listing says adds Lion Fred Rietze Memorial Park, answers 500. Checked 2026-11-25.',
  'MB/Morden':
    'No rink added. Every morden.ca page tried answered 403 on 2026-11-25 (/recreation, /sports-facilities, /public-skating), so no city page was read. Golden West news (Mar. 8 and July 21, 2025) describes a boarded outdoor rink by the courthouse, flooded by Morden Fire & Rescue and the police, whose boards were being replaced with donations; nothing read says it runs in 2026-27. Read the city pages in a browser, or ask Morden Fire & Rescue.',
  'MB/The Pas':
    'No rink added. The town’s Parks/Recreation and Roy H. Johnston Arena pages (townofthepas.ca) name no outdoor ice. Travel Manitoba’s Manitoba North skating page names outdoor rinks at Ralls Island Community Park and the Opasquia Agricultural Society Exhibition Grounds, with no address or detail; no operator page for either was found. Ask the town, 204-627-1134. Checked 2026-11-25.',
  'MB/Thompson':
    'Eastwood, Juniper and Southwood parks are in. The city’s Arenas & Skating page says its outdoor rinks are flooded, always accessible and closed below -35°C but names none; the three names are from Travel Manitoba, and each is placed at its park. No price, boards or lit hours given. Checked 2026-11-25.',
  'MB/Flin Flon':
    'Four of the seven rinks on the city’s Seasonal Facilities page are in; Birchview, South Hudson and Trailer Court are parked in data/rinks/_pending.json (the city gives only a name and a Street View link). Shinny is from the city’s Sports and Recreation page. No price, boards or lights given. Checked 2026-11-25.',
  'MB/Dauphin':
    'The DCT outdoor rink on the DMCC Grounds is in, from Parkland Recreation Services’ DMCC Grounds page (lighted, heated dressing area), placed at Credit Union Place on the same grounds. Not given: kind, boards, price, hours. dauphin.ca has no outdoor rink page; search listings mention a season notice with light hours that is no longer on dauphinrec.com. Checked 2026-11-25.',
  'MB/Selkirk':
    'No rink in the dataset yet. The city’s one rink (Water Tower Park, 368 Jemima St, free, mid-December through February) is sourced from its Outdoor Rink page and parked in data/rinks/_pending.json: OpenStreetMap has no house numbers on Jemima Street, and not the park, the arena or the curling club by name. Checked 2026-11-25.',
  'SK/Saskatoon':
    'Every rink in the city’s Outdoor Rinks table is in except City Park, Hampton Village, Idylwyld Park and Alexander MacGillivray Young Park, parked in data/rinks/_pending.json (whole street in OpenStreetMap), plus the Meewasin rink and the Clarence Downey oval. The table gives no boards, lights or kind, and the city calls its embedded Google map the comprehensive list; the map was not read. Skating-only times are 2025-26. No page gives a price for skating at Meewasin. Checked 2026-11-25.',
  'SK/Regina':
    'Every rink on the city’s Arenas & Outdoor Skating Rinks page is in except McDermid Park and the Speed Skating Oval, parked in data/rinks/_pending.json with the Mount Pleasant shinny site (whole street, or not in OpenStreetMap by name). The Al Ritchie Arena and Varsity Park shinny sites are folded into Gocki Park and Varsity Park. Kind is unknown: the page never says how the ice is made. Checked 2026-11-25.',
  'SK/Prince Albert':
    'No rink in the dataset yet. All nine outdoor rinks are sourced from the city’s Community Clubs page and parked in data/rinks/_pending.json: OpenStreetMap has none of the clubs, arenas or parks by name, and the addresses return nothing or a whole street. Needs a person to place them. Checked 2026-11-25.',
  'SK/Moose Jaw':
    'East End, Smith, Regal Heights and the Wakamow oval are in, from the city’s Outdoor Rinks page and its 2026 renewal plan. Sunningdale, Moose Square, West End, Kinfield, Clark Gillies, West Park, Veterans Peace Park and Wood Lily are parked in data/rinks/_pending.json (not in OpenStreetMap by name, or whole street). The Westheath rink (61 Wellington Dr) was under construction for 2026-27; the plan decommissions the Elgin and Henleaze pads and may hand West End, Smith, Kinfield and Clark Gillies to the community, so recheck in December. No price given. Checked 2026-11-25.',
  'SK/Swift Current':
    'No rink added. The city’s Outdoor Rinks & Crokicurl page (swiftcurrent.ca/divisions/community-services/recreation/recreational-facilities/outdoor-rinks) and its /i-want-to/find/outdoor-rinks copy both answered 403 on 2026-11-25, so nothing was read. Search listings name Highland, Sheldon Kennedy, Westside, North Hill, Southside and John A. Dyer, with schedules as city PDFs; read those in a browser.',
  'SK/Yorkton':
    'Weinmaster Park and the Patrick Park pathway are in. Heritage Heights, Knights of Columbus, Silver Heights and Ukrainian Pioneer parks are sourced and parked in data/rinks/_pending.json (not in OpenStreetMap by name; the city gives only a street). Boards are unknown: the How page mentions rink boards in general. No price given. Checked 2026-11-25.',
  'SK/North Battleford':
    'Connaught, Killdeer Park, St. Mary’s and the Senator Jenny Spyglass Outdoor Arena are in, from the city’s Outdoor Rinks page. Fairview Heights and Riverview are sourced and parked in data/rinks/_pending.json (the city gives only intersections). No boards or price given. Checked 2026-11-25.',
  'SK/Estevan':
    'Rusty Duce is in, from the city’s 2018 rink page. Westview (First Street) is sourced and parked in data/rinks/_pending.json (not in OpenStreetMap by name), and whether it runs this season is unconfirmed. Missing: the Kin Hillside rink, which has no city page; local news (sasktoday.ca, which refused the read) is the only mention found. No hours, boards or price. Checked 2026-11-25.',
  'SK/Humboldt':
    'St. Dominic School is in, from the city’s Parks, Trails & Outdoor Activities page. The page says a new outdoor rink at Centennial Park, near the skateboard park, is being built; add it when the city lists it as open. Checked 2026-11-25.',
  'NS/Halifax':
    'The Emera Oval is in. Missing: the volunteer rinks. The city’s Outdoor Community Rink Program page took 2026 applications until Oct. 11, 2026 and lists no rinks, and neither does its 2026 handbook; add them if a list is posted. The city no longer tests lake ice and asks residents to stay off frozen lakes, so no lakes were added. Boards unknown. Checked 2026-11-25.',
  'NS/Antigonish':
    'No rink added. The town’s recreation, facilities, programming and equipment pages (townofantigonish.ca) name no outdoor ice; its open skates are in the Antigonish Arena. A temporary rink on a ballfield at Dr. John Hugh Gillis High School was flooded in January 2018 (yourquadcounties.ca); nothing newer was found. The county’s sites (antigonishcounty.ca, recreation.antigonishcounty.ns.ca) answered 403 and were not read. Ask town recreation, 902-863-7612. Checked 2026-11-25.',
  'NS/Wolfville':
    'No rink added. The town’s parks, Reservoir Park, sports fields and recreation pages mention no skating. The Reservoir Park ponds are skated on, but CBC (Feb. 2020) reports a town "no skating" sign there, so they were left out. Benjamin Bridge winery (1966 White Rock Rd) has run a paid outdoor rink, per undated third-party listings; benjaminbridge.com answered 403 on 2026-11-25 and was not read. Read it in a browser.',
  'NB/Moncton':
    'The Ian Fowler Oval, Kaboom Rink, Muskrat Skating Trail, Victoria Park and Mapleton Park are in, from the city’s Public Skating page and the map on its Winter Park Conditions page. Missing: the volunteer rinks. The Community Outdoor Skating Rink Program page lists 17 parks where a group may apply to run one, not the ones that did; add them if a list is posted. Not given: how any of the ice is made, or a price. Checked 2026-11-25.',
  'NB/Fredericton':
    'Officers’ Square and the Carleton, Henry, Killarney Lake and Odell park rinks are in, from the city’s Arenas & Outdoor Rinks page. Downing Street, Islandview and Lincoln Heights parks are parked in data/rinks/_pending.json (nothing to geocode). Mitch Clarke Park (Johnston Ave) was left out: the city calls it a synthetic ice surface. Boards and price not given. Checked 2026-11-25.',
  'NB/Dieppe':
    'The Place 1604 oval and Parc Rotary St-Anselme are in, from the city’s French pages. Missing: how many rinks Rotary has. A search listing of an older city notice gives two there, one for hockey and ringette, but that page (dieppe.ca/fr/nouvelles/venez-profiter-de-nos-patinoires-extrieures.aspx) now answers 404 and the park page says only outdoor skating. Parc Dover lists no ice. Recheck in December for a new notice. Checked 2026-11-25.',
  'NB/Riverview':
    'No rink added. townofriverview.ca answered 403 with an anti-crawler page on 2026-11-25 (node/343, Hockey and Skating Rinks; news/skating-oval-closed-maintenance), so nothing was read. Search listings name a skating oval at Winter Wonderland Park, Quinn Court. Have a person read the town’s rinks page.',
  'NB/Miramichi':
    'The Wayne MacDonald Outdoor Rink (Howard St, Chatham) is sourced from a city release of Apr. 2026 and parked in data/rinks/_pending.json (only a street to geocode). The city’s arenas, outdoor fields and recreation pages list no other outdoor ice; the old Nordin outdoor rink is now pickleball courts. The recreation guides on issuu did not load as text, and search listings say they mention a planned winter skating trail. Checked 2026-11-25.',
  'NB/Edmundston':
    'The Bill-Turgeon Stadium oval and rink and Mgr-Eymard-Desjardins Park (Verret) are in, from the city’s French notices of Jan. and Dec. 2025. Boucher-Office (Edmundston-Nord), de la Raquoise (Iroquois) and Lévio-Clavette (Rivière-Verte) are parked in data/rinks/_pending.json (not in OpenStreetMap by name, no address). Archibald-Fraser and Saint-Jacques parks list a patinoire extérieure on the parks page but neither season notice runs one, so they were left out. The city’s ArcGIS map of outdoor facilities refused access. Not given: kind, boards, price, whether hockey is allowed. Recheck in mid-December for the 2026-27 notice. Checked 2026-11-25.',
  'NB/Bathurst':
    'Centennial Park is in, from the city’s Jan. 14, 2026 notice. La Promenade Waterfront is sourced (Jan. 2025 notice) and parked in data/rinks/_pending.json as unverified: nothing to geocode, and a text search of city notices 500 to 760 found nothing on it for 2025-26. Kind, boards, hours and price not given for either, and nothing is posted for 2026-27. Recheck in January; city recreation 506-548-0410. Checked 2026-11-25.',
  'NB/Campbellton':
    'Tide Head is in, from the Campbellton Regional Community’s Nov. 2026 winter brochure and 2025 hours sheet. The Campbellton (39 George St) and Atholville (104 Mair St) rinks are parked in data/rinks/_pending.json (only a street to geocode). The 2026 brochure puts the Campbellton rink on Arran St; confirm which. No 2026-27 hours were posted, and whether the Tide Head board and asphalt work announced Aug. 31, 2026 is done is not stated. Kind, lights and price not given. Community office 506-789-2700. Checked 2026-11-25.',
  'NL/Mount Pearl':
    'No rink added. The city’s Community Skating Rinks page is gone: mountpearl.ca was rebuilt, and on 2026-11-25 the page’s address answered 404, its old ?p= links led to the home page, and the new parks, facilities, drop-in and sitemap pages name no outdoor rink. An archived copy (web.archive.org, Aug. 29, 2025; statuses of Feb. 28, 2025) lists three city rinks: Team Gushue Sports Complex (Ed Moyst Field), Murley Drive and Montclair Street, with hockey only 9–10 a.m., noon–1 p.m. and 3–4 p.m. They were not built from it because nothing current says the city still runs them. Recheck in January, or ask info@mountpearl.ca.',
  'NL/Labrador City':
    'No rink added. The Harrie Lake rink (top of Canning Ave) and Chill’s Loop (built each year beside the arena, 411 Booth Ave) are sourced from the town’s pages (labradorwest.com/labrador-city) and parked in data/rinks/_pending.json (only a street to geocode for either). The town’s rinks list, changed Sept. 25, 2025, names Chill’s Loop but not Harrie Lake; check with town recreation, 709-944-3602, that Harrie Lake is still built.',
  'PE/Summerside':
    'The Schurman Park rink and the Queen Elizabeth Park oval are in, from Explore Summerside (Feb. 2026 listing) and CBC. Missing: the city’s own Skating page (summerside.hosted.civiclive.com/i_want_to_go___/skating), which answered 403 with a Cloudflare block on 2026-11-25; its summerside.ca address is 404. Search listings say it also names outdoor ice at Green’s Shore and the bantam soccer field at Credit Union Place. Have a person read it, or ask Credit Union Place, 902-432-1234.',
  'PE/Cornwall':
    'The two Terry Fox Sports Complex rinks are in, from the town’s Winter 2025 and Fall 2026 guides, the Snowfest 2026 flyer and the 2020 Outdoor Rinks page. The Town Hall rink is parked in data/rinks/_pending.json (the new address is a whole street in OpenStreetMap). The sources disagree on whether one Terry Fox rink is for skating. Boards and price not given. Recheck when a Winter 2027 guide is posted. Checked 2026-11-25.',
  'PE/Montague':
    'No rink added. Montague is part of Three Rivers, whose recreation, programs, community services and parks, trails and facilities pages name only indoor rinks (Cavendish Farms Wellness Centre, Three Rivers Sportsplex, Montague Curling Rink). CBC (Dec. 22, 2021) says the town would have outdoor rinks in Montague and Cardigan that winter, with no address. Search listings show a Community Outdoor Rink application for 2024; the PDF answered 404. Ask the town. Checked 2026-11-25.',
  'PE/Kensington':
    'No rink added. kensington.ca answered 403 with a Cloudflare challenge on 2026-11-25 (home, news, parks-and-playgrounds), so nothing was read. Searches found only the indoor arena. Have a person read the town’s recreation pages.',
  'YT/Whitehorse':
    'Twenty of the 32 rinks in the city’s 2026/27 table (whitehorse.ca parks page) are in. Gadzoosdaa, Stewart, Winze, Kwanlin Dün, Aksala, Wolf Creek, Pine Ridge, Salmon Trail, Canyon Crescent, Whitehorse Copper, Hidden Valley and Raven’s Ridge are parked in data/rinks/_pending.json (only a street, or nothing, in OpenStreetMap). No rink was marked ready for 2026/27 yet, and rinks run only where volunteers apply, so recheck the table in December. The page does not say which rinks have boards or lights, or give a price. Checked 2026-11-25.',
  'YT/Dawson City':
    'The Minto Park rink is in as unverified, from two city event pages (December 2025, March 2026). The city’s Minto Park, facilities and recreation pages do not mention outdoor ice, so kind, boards, price, hours and whether it runs in 2026-27 are unknown. Ask recreation@cityofdawson.ca. Checked 2026-11-25.',
  'NT/Hay River':
    'No rink in the dataset. The Ray Benoit Rink (Inukshuk Park) and the Vale Island rink, both worked on in 2026, are parked in data/rinks/_pending.json: neither is in OpenStreetMap and the town publishes no address. Boards were due at the end of November 2026, so kind, boards, price, hours and whether either runs in 2026-27 are not established. A 2022 NNSL report names a rink at the West Point First Nation playground; no operator page was found. Recheck the council packages (hayriver.com/council-agendas) in January. Checked 2026-11-25.',
  'NT/Inuvik':
    'No rink added. The town’s Free Things To Do page (inuvik.ca) says to skate “either outdoors or inside” but names only the Midnight Sun Complex. Its arena, parks and facilities, parks and trails, explore our outdoors and recreation programs pages, 2015 recreation map and January–February 2026 newsletter name no outdoor rink, and searches found none. Ask recreation@inuvik.ca, 867-777-8609. Checked 2026-11-25.',
  'NU/Iqaluit':
    'The NorthMart, Ball Diamond and Apex Playground rinks are in as unverified, from the city’s Feb. 28, 2025 notice. Nothing newer turned up in the city’s site search or the first four pages of its recreation notices, so whether they run in 2026-27 is not established; nor are kind, boards, lights, price or hours. A 2014 Nunatsiaq caption also names rinks at Nakasuk School (basketball court and soccer field) and Aqsarniit’s basketball court, not in the 2025 list. Recheck in February; City recreation 867-979-5611. Checked 2026-11-25.',
  'NU/Rankin Inlet':
    'No rink added: no hamlet page names outdoor ice (rankininlet.ca things to do, events, news and the rest of its 23 pages were searched for “rink”; its linked PDFs were not read). The rinks on Williamson Lake are real but known only from news: the fire chief, “a couple of skating rinks on it” in spring (Nunavut News, Oct. 31, 2026); the recreation co-ordinator, “our outdoor rinks on Williamson Lake” (Yellowknifer, Apr. 6, 2020); a 2017 Nunatsiaq caption says hamlet recreation staff maintain one. The lake geocodes. Needs an operator page or the hamlet’s word. Checked 2026-11-25.',
  'NU/Cambridge Bay':
    'No rink added. cambridgebay.ca is an “under construction” page, so no current hamlet page could be read. An archived copy of its Recreation page (Aug. 14, 2026) lists the arena complex, gyms, pool, basketball court and ball diamond, and no outdoor ice. CBC (Jan. 10, 2023) covers a rink two residents cleared on the sea ice while the arena was shut; the arena reopened that February (Nunatsiaq) and searches found nothing newer on the sea-ice rink. Recheck the new site; hamlet office 867-983-4650. Checked 2026-11-25.',
};
