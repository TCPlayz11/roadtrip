// [id, name, lat, lng, days, ideas]
const HOME = { name: "Home (Vermont)", ll: [44.48, -73.21] };
const STOPS = [
  ["buffalo","Buffalo, NY",42.886,-78.878,1,["Niagara Falls","Wings at Anchor Bar","Canalside"]],
  ["cleveland","Cleveland, OH",41.499,-81.694,1,["Rock & Roll Hall of Fame","Edgewater Beach","West Side Market"]],
  ["detroit","Detroit, MI",42.331,-83.046,2,["Henry Ford Museum","Belle Isle","Motown Museum"]],
  ["chicago","Chicago, IL",41.878,-87.630,2,["Millennium Park","Deep dish pizza","Navy Pier"]],
  ["stlouis","St. Louis, MO",38.627,-90.199,1,["Gateway Arch","City Museum","Forest Park"]],
  ["littlerock","Little Rock, AR",34.746,-92.290,1,["Pinnacle Mountain","River Market","Big Dam Bridge"]],
  ["dallas","Dallas, TX",32.777,-96.797,2,["AT&T Stadium tour","Texas BBQ","Sixth Floor Museum"]],
  ["houston","Houston, TX",29.760,-95.370,1,["Space Center Houston","Buffalo Bayou Park","Tex-Mex dinner"]],
  ["neworleans","New Orleans, LA",29.951,-90.072,3,["French Quarter","Beignets at Cafe du Monde","National WWII Museum"]],
  ["tallahassee","Tallahassee, FL",30.438,-84.281,1,["Wakulla Springs","Florida State campus","Cascades Park"]],
  ["tampa","Tampa, FL",27.951,-82.457,2,["Clearwater Beach","Busch Gardens","Cuban sandwich"]],
  ["miami","Miami, FL",25.762,-80.192,4,["South Beach","Wynwood Walls","Everglades airboat"]],
  ["orlando","Orlando, FL",28.538,-81.379,3,["Universal Orlando","Disney Springs","Swim at a spring"]],
  ["jacksonville","Jacksonville, FL",30.332,-81.656,1,["Jacksonville Beach","Stadium photo stop","Little Talbot Island"]],
  ["charleston","Charleston, SC",32.776,-79.931,1,["Rainbow Row","Folly Beach","Waterfront Park"]],
  ["myrtle","Myrtle Beach, SC",33.689,-78.887,2,["Beach day","Boardwalk and SkyWheel","Mini golf"]],
  ["vabeach","Virginia Beach, VA",36.853,-75.978,2,["Boardwalk bikes","First Landing State Park","Virginia Aquarium"]],
  ["dc","Washington, DC",38.907,-77.037,3,["National Mall","Air and Space Museum","Monuments at night"]],
  ["philly","Philadelphia, PA",39.953,-75.165,2,["Cheesesteaks","Rocky Steps","Liberty Bell"]],
  ["nyc","New York, NY",40.713,-74.006,2,["Central Park","Times Square","Brooklyn Bridge walk"]],
  ["boston","Boston, MA",42.360,-71.059,1,["Freedom Trail","Fenway Park","North End food"]]
].map(([id,name,lat,lng,days,ideas]) => ({ id, name, ll:[lat,lng], days, ideas }));
