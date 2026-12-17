(function (global) {
  "use strict";

  /**
   * Major cities covering all 193 United Nations member states,
   * plus additional major cities for multi-timezone and populous countries.
   */
  const UN_CITIES = [
    // A (11)
    { id: "kabul", name: "Kabul", country: "Afghanistan", region: "Asia", timeZone: "Asia/Kabul" },
    { id: "tirana", name: "Tirana", country: "Albania", region: "Europe", timeZone: "Europe/Tirane" },
    { id: "algiers", name: "Algiers", country: "Algeria", region: "Africa", timeZone: "Africa/Algiers" },
    { id: "andorra-la-vella", name: "Andorra la Vella", country: "Andorra", region: "Europe", timeZone: "Europe/Andorra" },
    { id: "luanda", name: "Luanda", country: "Angola", region: "Africa", timeZone: "Africa/Luanda" },
    { id: "st-johns-ag", name: "St. John's", country: "Antigua and Barbuda", region: "Americas", timeZone: "America/Antigua" },
    { id: "buenos-aires", name: "Buenos Aires", country: "Argentina", region: "Americas", timeZone: "America/Argentina/Buenos_Aires" },
    { id: "cordoba", name: "Cordoba", country: "Argentina", region: "Americas", timeZone: "America/Argentina/Cordoba" },
    { id: "yerevan", name: "Yerevan", country: "Armenia", region: "Asia", timeZone: "Asia/Yerevan" },
    { id: "sydney", name: "Sydney", country: "Australia", region: "Oceania", timeZone: "Australia/Sydney" },
    { id: "melbourne", name: "Melbourne", country: "Australia", region: "Oceania", timeZone: "Australia/Melbourne" },
    { id: "brisbane", name: "Brisbane", country: "Australia", region: "Oceania", timeZone: "Australia/Brisbane" },
    { id: "adelaide", name: "Adelaide", country: "Australia", region: "Oceania", timeZone: "Australia/Adelaide" },
    { id: "perth", name: "Perth", country: "Australia", region: "Oceania", timeZone: "Australia/Perth" },
    { id: "vienna", name: "Vienna", country: "Austria", region: "Europe", timeZone: "Europe/Vienna" },
    { id: "baku", name: "Baku", country: "Azerbaijan", region: "Asia", timeZone: "Asia/Baku" },

    // B (17)
    { id: "nassau", name: "Nassau", country: "Bahamas", region: "Americas", timeZone: "America/Nassau" },
    { id: "manama", name: "Manama", country: "Bahrain", region: "Middle East", timeZone: "Asia/Bahrain" },
    { id: "dhaka", name: "Dhaka", country: "Bangladesh", region: "Asia", timeZone: "Asia/Dhaka" },
    { id: "bridgetown", name: "Bridgetown", country: "Barbados", region: "Americas", timeZone: "America/Barbados" },
    { id: "minsk", name: "Minsk", country: "Belarus", region: "Europe", timeZone: "Europe/Minsk" },
    { id: "brussels", name: "Brussels", country: "Belgium", region: "Europe", timeZone: "Europe/Brussels" },
    { id: "belize-city", name: "Belize City", country: "Belize", region: "Americas", timeZone: "America/Belize" },
    { id: "cotonou", name: "Cotonou", country: "Benin", region: "Africa", timeZone: "Africa/Porto-Novo" },
    { id: "thimphu", name: "Thimphu", country: "Bhutan", region: "Asia", timeZone: "Asia/Thimphu" },
    { id: "la-paz", name: "La Paz", country: "Bolivia", region: "Americas", timeZone: "America/La_Paz" },
    { id: "sarajevo", name: "Sarajevo", country: "Bosnia and Herzegovina", region: "Europe", timeZone: "Europe/Sarajevo" },
    { id: "gaborone", name: "Gaborone", country: "Botswana", region: "Africa", timeZone: "Africa/Gaborone" },
    { id: "sao-paulo", name: "Sao Paulo", country: "Brazil", region: "Americas", timeZone: "America/Sao_Paulo" },
    { id: "rio-de-janeiro", name: "Rio de Janeiro", country: "Brazil", region: "Americas", timeZone: "America/Sao_Paulo" },
    { id: "manaus", name: "Manaus", country: "Brazil", region: "Americas", timeZone: "America/Manaus" },
    { id: "bandar-seri-begawan", name: "Bandar Seri Begawan", country: "Brunei", region: "Asia", timeZone: "Asia/Brunei" },
    { id: "sofia", name: "Sofia", country: "Bulgaria", region: "Europe", timeZone: "Europe/Sofia" },
    { id: "ouagadougou", name: "Ouagadougou", country: "Burkina Faso", region: "Africa", timeZone: "Africa/Ouagadougou" },
    { id: "bujumbura", name: "Bujumbura", country: "Burundi", region: "Africa", timeZone: "Africa/Bujumbura" },

    // C (17)
    { id: "praia", name: "Praia", country: "Cabo Verde", region: "Africa", timeZone: "Atlantic/Cape_Verde" },
    { id: "phnom-penh", name: "Phnom Penh", country: "Cambodia", region: "Asia", timeZone: "Asia/Phnom_Penh" },
    { id: "yaounde", name: "Yaounde", country: "Cameroon", region: "Africa", timeZone: "Africa/Douala" },
    { id: "toronto", name: "Toronto", country: "Canada", region: "Americas", timeZone: "America/Toronto" },
    { id: "vancouver", name: "Vancouver", country: "Canada", region: "Americas", timeZone: "America/Vancouver" },
    { id: "calgary", name: "Calgary", country: "Canada", region: "Americas", timeZone: "America/Edmonton" },
    { id: "winnipeg", name: "Winnipeg", country: "Canada", region: "Americas", timeZone: "America/Winnipeg" },
    { id: "halifax", name: "Halifax", country: "Canada", region: "Americas", timeZone: "America/Halifax" },
    { id: "st-johns-ca", name: "St. John's", country: "Canada", region: "Americas", timeZone: "America/St_Johns" },
    { id: "bangui", name: "Bangui", country: "Central African Republic", region: "Africa", timeZone: "Africa/Bangui" },
    { id: "ndjamena", name: "N'Djamena", country: "Chad", region: "Africa", timeZone: "Africa/Ndjamena" },
    { id: "santiago", name: "Santiago", country: "Chile", region: "Americas", timeZone: "America/Santiago" },
    { id: "easter-island", name: "Easter Island", country: "Chile", region: "Oceania", timeZone: "Pacific/Easter" },
    { id: "shanghai", name: "Shanghai", country: "China", region: "Asia", timeZone: "Asia/Shanghai" },
    { id: "beijing", name: "Beijing", country: "China", region: "Asia", timeZone: "Asia/Shanghai" },
    { id: "hong-kong", name: "Hong Kong", country: "China", region: "Asia", timeZone: "Asia/Hong_Kong" },
    { id: "bogota", name: "Bogota", country: "Colombia", region: "Americas", timeZone: "America/Bogota" },
    { id: "moroni", name: "Moroni", country: "Comoros", region: "Africa", timeZone: "Indian/Comoro" },
    { id: "brazzaville", name: "Brazzaville", country: "Congo", region: "Africa", timeZone: "Africa/Brazzaville" },
    { id: "san-jose", name: "San Jose", country: "Costa Rica", region: "Americas", timeZone: "America/Costa_Rica" },
    { id: "abidjan", name: "Abidjan", country: "Cote d'Ivoire", region: "Africa", timeZone: "Africa/Abidjan" },
    { id: "zagreb", name: "Zagreb", country: "Croatia", region: "Europe", timeZone: "Europe/Zagreb" },
    { id: "havana", name: "Havana", country: "Cuba", region: "Americas", timeZone: "America/Havana" },
    { id: "nicosia", name: "Nicosia", country: "Cyprus", region: "Europe", timeZone: "Asia/Nicosia" },
    { id: "prague", name: "Prague", country: "Czechia", region: "Europe", timeZone: "Europe/Prague" },

    // D (6)
    { id: "pyongyang", name: "Pyongyang", country: "North Korea", region: "Asia", timeZone: "Asia/Pyongyang" },
    { id: "kinshasa", name: "Kinshasa", country: "Democratic Republic of the Congo", region: "Africa", timeZone: "Africa/Kinshasa" },
    { id: "lubumbashi", name: "Lubumbashi", country: "Democratic Republic of the Congo", region: "Africa", timeZone: "Africa/Lubumbashi" },
    { id: "copenhagen", name: "Copenhagen", country: "Denmark", region: "Europe", timeZone: "Europe/Copenhagen" },
    { id: "djibouti", name: "Djibouti", country: "Djibouti", region: "Africa", timeZone: "Africa/Djibouti" },
    { id: "roseau", name: "Roseau", country: "Dominica", region: "Americas", timeZone: "America/Dominica" },
    { id: "santo-domingo", name: "Santo Domingo", country: "Dominican Republic", region: "Americas", timeZone: "America/Santo_Domingo" },

    // E (8)
    { id: "quito", name: "Quito", country: "Ecuador", region: "Americas", timeZone: "America/Guayaquil" },
    { id: "galapagos", name: "Galapagos", country: "Ecuador", region: "Americas", timeZone: "Pacific/Galapagos" },
    { id: "cairo", name: "Cairo", country: "Egypt", region: "Africa", timeZone: "Africa/Cairo" },
    { id: "san-salvador", name: "San Salvador", country: "El Salvador", region: "Americas", timeZone: "America/El_Salvador" },
    { id: "malabo", name: "Malabo", country: "Equatorial Guinea", region: "Africa", timeZone: "Africa/Malabo" },
    { id: "asmara", name: "Asmara", country: "Eritrea", region: "Africa", timeZone: "Africa/Asmara" },
    { id: "tallinn", name: "Tallinn", country: "Estonia", region: "Europe", timeZone: "Europe/Tallinn" },
    { id: "mbabane", name: "Mbabane", country: "Eswatini", region: "Africa", timeZone: "Africa/Mbabane" },
    { id: "addis-ababa", name: "Addis Ababa", country: "Ethiopia", region: "Africa", timeZone: "Africa/Addis_Ababa" },

    // F (3)
    { id: "suva", name: "Suva", country: "Fiji", region: "Oceania", timeZone: "Pacific/Fiji" },
    { id: "helsinki", name: "Helsinki", country: "Finland", region: "Europe", timeZone: "Europe/Helsinki" },
    { id: "paris", name: "Paris", country: "France", region: "Europe", timeZone: "Europe/Paris" },

    // G (11)
    { id: "libreville", name: "Libreville", country: "Gabon", region: "Africa", timeZone: "Africa/Libreville" },
    { id: "banjul", name: "Banjul", country: "Gambia", region: "Africa", timeZone: "Africa/Banjul" },
    { id: "tbilisi", name: "Tbilisi", country: "Georgia", region: "Asia", timeZone: "Asia/Tbilisi" },
    { id: "berlin", name: "Berlin", country: "Germany", region: "Europe", timeZone: "Europe/Berlin" },
    { id: "frankfurt", name: "Frankfurt", country: "Germany", region: "Europe", timeZone: "Europe/Berlin" },
    { id: "accra", name: "Accra", country: "Ghana", region: "Africa", timeZone: "Africa/Accra" },
    { id: "athens", name: "Athens", country: "Greece", region: "Europe", timeZone: "Europe/Athens" },
    { id: "st-georges", name: "St. George's", country: "Grenada", region: "Americas", timeZone: "America/Grenada" },
    { id: "guatemala-city", name: "Guatemala City", country: "Guatemala", region: "Americas", timeZone: "America/Guatemala" },
    { id: "conakry", name: "Conakry", country: "Guinea", region: "Africa", timeZone: "Africa/Conakry" },
    { id: "bissau", name: "Bissau", country: "Guinea-Bissau", region: "Africa", timeZone: "Africa/Bissau" },
    { id: "georgetown", name: "Georgetown", country: "Guyana", region: "Americas", timeZone: "America/Guyana" },

    // H (3)
    { id: "port-au-prince", name: "Port-au-Prince", country: "Haiti", region: "Americas", timeZone: "America/Port-au-Prince" },
    { id: "tegucigalpa", name: "Tegucigalpa", country: "Honduras", region: "Americas", timeZone: "America/Tegucigalpa" },
    { id: "budapest", name: "Budapest", country: "Hungary", region: "Europe", timeZone: "Europe/Budapest" },

    // I (8)
    { id: "reykjavik", name: "Reykjavik", country: "Iceland", region: "Europe", timeZone: "Atlantic/Reykjavik" },
    { id: "mumbai", name: "Mumbai", country: "India", region: "Asia", timeZone: "Asia/Kolkata" },
    { id: "new-delhi", name: "New Delhi", country: "India", region: "Asia", timeZone: "Asia/Kolkata" },
    { id: "bengaluru", name: "Bengaluru", country: "India", region: "Asia", timeZone: "Asia/Kolkata" },
    { id: "jakarta", name: "Jakarta", country: "Indonesia", region: "Asia", timeZone: "Asia/Jakarta" },
    { id: "makassar", name: "Makassar", country: "Indonesia", region: "Asia", timeZone: "Asia/Makassar" },
    { id: "jayapura", name: "Jayapura", country: "Indonesia", region: "Asia", timeZone: "Asia/Jayapura" },
    { id: "tehran", name: "Tehran", country: "Iran", region: "Middle East", timeZone: "Asia/Tehran" },
    { id: "baghdad", name: "Baghdad", country: "Iraq", region: "Middle East", timeZone: "Asia/Baghdad" },
    { id: "dublin", name: "Dublin", country: "Ireland", region: "Europe", timeZone: "Europe/Dublin" },
    { id: "tel-aviv", name: "Tel Aviv", country: "Israel", region: "Middle East", timeZone: "Asia/Jerusalem" },
    { id: "rome", name: "Rome", country: "Italy", region: "Europe", timeZone: "Europe/Rome" },
    { id: "milan", name: "Milan", country: "Italy", region: "Europe", timeZone: "Europe/Rome" },

    // J (3)
    { id: "kingston", name: "Kingston", country: "Jamaica", region: "Americas", timeZone: "America/Jamaica" },
    { id: "tokyo", name: "Tokyo", country: "Japan", region: "Asia", timeZone: "Asia/Tokyo" },
    { id: "osaka", name: "Osaka", country: "Japan", region: "Asia", timeZone: "Asia/Tokyo" },
    { id: "amman", name: "Amman", country: "Jordan", region: "Middle East", timeZone: "Asia/Amman" },

    // K (6)
    { id: "almaty", name: "Almaty", country: "Kazakhstan", region: "Asia", timeZone: "Asia/Almaty" },
    { id: "astana", name: "Astana", country: "Kazakhstan", region: "Asia", timeZone: "Asia/Almaty" },
    { id: "nairobi", name: "Nairobi", country: "Kenya", region: "Africa", timeZone: "Africa/Nairobi" },
    { id: "tarawa", name: "Tarawa", country: "Kiribati", region: "Oceania", timeZone: "Pacific/Tarawa" },
    { id: "kiritimati", name: "Kiritimati", country: "Kiribati", region: "Oceania", timeZone: "Pacific/Kiritimati" },
    { id: "kuwait-city", name: "Kuwait City", country: "Kuwait", region: "Middle East", timeZone: "Asia/Kuwait" },
    { id: "bishkek", name: "Bishkek", country: "Kyrgyzstan", region: "Asia", timeZone: "Asia/Bishkek" },

    // L (9)
    { id: "vientiane", name: "Vientiane", country: "Laos", region: "Asia", timeZone: "Asia/Vientiane" },
    { id: "riga", name: "Riga", country: "Latvia", region: "Europe", timeZone: "Europe/Riga" },
    { id: "beirut", name: "Beirut", country: "Lebanon", region: "Middle East", timeZone: "Asia/Beirut" },
    { id: "maseru", name: "Maseru", country: "Lesotho", region: "Africa", timeZone: "Africa/Maseru" },
    { id: "monrovia", name: "Monrovia", country: "Liberia", region: "Africa", timeZone: "Africa/Monrovia" },
    { id: "tripoli", name: "Tripoli", country: "Libya", region: "Africa", timeZone: "Africa/Tripoli" },
    { id: "vaduz", name: "Vaduz", country: "Liechtenstein", region: "Europe", timeZone: "Europe/Vaduz" },
    { id: "vilnius", name: "Vilnius", country: "Lithuania", region: "Europe", timeZone: "Europe/Vilnius" },
    { id: "luxembourg", name: "Luxembourg", country: "Luxembourg", region: "Europe", timeZone: "Europe/Luxembourg" },

    // M (18)
    { id: "antananarivo", name: "Antananarivo", country: "Madagascar", region: "Africa", timeZone: "Indian/Antananarivo" },
    { id: "lilongwe", name: "Lilongwe", country: "Malawi", region: "Africa", timeZone: "Africa/Blantyre" },
    { id: "kuala-lumpur", name: "Kuala Lumpur", country: "Malaysia", region: "Asia", timeZone: "Asia/Kuala_Lumpur" },
    { id: "male", name: "Male", country: "Maldives", region: "Asia", timeZone: "Indian/Maldives" },
    { id: "bamako", name: "Bamako", country: "Mali", region: "Africa", timeZone: "Africa/Bamako" },
    { id: "valletta", name: "Valletta", country: "Malta", region: "Europe", timeZone: "Europe/Malta" },
    { id: "majuro", name: "Majuro", country: "Marshall Islands", region: "Oceania", timeZone: "Pacific/Majuro" },
    { id: "nouakchott", name: "Nouakchott", country: "Mauritania", region: "Africa", timeZone: "Africa/Nouakchott" },
    { id: "port-louis", name: "Port Louis", country: "Mauritius", region: "Africa", timeZone: "Indian/Mauritius" },
    { id: "mexico-city", name: "Mexico City", country: "Mexico", region: "Americas", timeZone: "America/Mexico_City" },
    { id: "cancun", name: "Cancun", country: "Mexico", region: "Americas", timeZone: "America/Cancun" },
    { id: "tijuana", name: "Tijuana", country: "Mexico", region: "Americas", timeZone: "America/Tijuana" },
    { id: "palikir", name: "Palikir", country: "Micronesia", region: "Oceania", timeZone: "Pacific/Pohnpei" },
    { id: "chisinau", name: "Chisinau", country: "Moldova", region: "Europe", timeZone: "Europe/Chisinau" },
    { id: "monaco", name: "Monaco", country: "Monaco", region: "Europe", timeZone: "Europe/Monaco" },
    { id: "ulaanbaatar", name: "Ulaanbaatar", country: "Mongolia", region: "Asia", timeZone: "Asia/Ulaanbaatar" },
    { id: "podgorica", name: "Podgorica", country: "Montenegro", region: "Europe", timeZone: "Europe/Podgorica" },
    { id: "casablanca", name: "Casablanca", country: "Morocco", region: "Africa", timeZone: "Africa/Casablanca" },
    { id: "maputo", name: "Maputo", country: "Mozambique", region: "Africa", timeZone: "Africa/Maputo" },
    { id: "yangon", name: "Yangon", country: "Myanmar", region: "Asia", timeZone: "Asia/Yangon" },

    // N (11)
    { id: "windhoek", name: "Windhoek", country: "Namibia", region: "Africa", timeZone: "Africa/Windhoek" },
    { id: "yaren", name: "Yaren", country: "Nauru", region: "Oceania", timeZone: "Pacific/Nauru" },
    { id: "kathmandu", name: "Kathmandu", country: "Nepal", region: "Asia", timeZone: "Asia/Kathmandu" },
    { id: "amsterdam", name: "Amsterdam", country: "Netherlands", region: "Europe", timeZone: "Europe/Amsterdam" },
    { id: "auckland", name: "Auckland", country: "New Zealand", region: "Oceania", timeZone: "Pacific/Auckland" },
    { id: "wellington", name: "Wellington", country: "New Zealand", region: "Oceania", timeZone: "Pacific/Auckland" },
    { id: "managua", name: "Managua", country: "Nicaragua", region: "Americas", timeZone: "America/Managua" },
    { id: "niamey", name: "Niamey", country: "Niger", region: "Africa", timeZone: "Africa/Niamey" },
    { id: "lagos", name: "Lagos", country: "Nigeria", region: "Africa", timeZone: "Africa/Lagos" },
    { id: "abuja", name: "Abuja", country: "Nigeria", region: "Africa", timeZone: "Africa/Lagos" },
    { id: "skopje", name: "Skopje", country: "North Macedonia", region: "Europe", timeZone: "Europe/Skopje" },
    { id: "oslo", name: "Oslo", country: "Norway", region: "Europe", timeZone: "Europe/Oslo" },

    // O (1)
    { id: "muscat", name: "Muscat", country: "Oman", region: "Middle East", timeZone: "Asia/Muscat" },

    // P (10)
    { id: "karachi", name: "Karachi", country: "Pakistan", region: "Asia", timeZone: "Asia/Karachi" },
    { id: "lahore", name: "Lahore", country: "Pakistan", region: "Asia", timeZone: "Asia/Karachi" },
    { id: "ngerulmud", name: "Ngerulmud", country: "Palau", region: "Oceania", timeZone: "Pacific/Palau" },
    { id: "panama-city", name: "Panama City", country: "Panama", region: "Americas", timeZone: "America/Panama" },
    { id: "port-moresby", name: "Port Moresby", country: "Papua New Guinea", region: "Oceania", timeZone: "Pacific/Port_Moresby" },
    { id: "asuncion", name: "Asuncion", country: "Paraguay", region: "Americas", timeZone: "America/Asuncion" },
    { id: "lima", name: "Lima", country: "Peru", region: "Americas", timeZone: "America/Lima" },
    { id: "manila", name: "Manila", country: "Philippines", region: "Asia", timeZone: "Asia/Manila" },
    { id: "warsaw", name: "Warsaw", country: "Poland", region: "Europe", timeZone: "Europe/Warsaw" },
    { id: "lisbon", name: "Lisbon", country: "Portugal", region: "Europe", timeZone: "Europe/Lisbon" },
    { id: "ponta-delgada", name: "Ponta Delgada (Azores)", country: "Portugal", region: "Europe", timeZone: "Atlantic/Azores" },

    // Q (1)
    { id: "doha", name: "Doha", country: "Qatar", region: "Middle East", timeZone: "Asia/Qatar" },

    // R (4)
    { id: "seoul", name: "Seoul", country: "South Korea", region: "Asia", timeZone: "Asia/Seoul" },
    { id: "bucharest", name: "Bucharest", country: "Romania", region: "Europe", timeZone: "Europe/Bucharest" },
    { id: "moscow", name: "Moscow", country: "Russia", region: "Europe", timeZone: "Europe/Moscow" },
    { id: "yekaterinburg", name: "Yekaterinburg", country: "Russia", region: "Asia", timeZone: "Asia/Yekaterinburg" },
    { id: "novosibirsk", name: "Novosibirsk", country: "Russia", region: "Asia", timeZone: "Asia/Novosibirsk" },
    { id: "vladivostok", name: "Vladivostok", country: "Russia", region: "Asia", timeZone: "Asia/Vladivostok" },
    { id: "kigali", name: "Kigali", country: "Rwanda", region: "Africa", timeZone: "Africa/Kigali" },

    // S (26)
    { id: "basseterre", name: "Basseterre", country: "Saint Kitts and Nevis", region: "Americas", timeZone: "America/St_Kitts" },
    { id: "castries", name: "Castries", country: "Saint Lucia", region: "Americas", timeZone: "America/St_Lucia" },
    { id: "kingstown", name: "Kingstown", country: "Saint Vincent and the Grenadines", region: "Americas", timeZone: "America/St_Vincent" },
    { id: "apia", name: "Apia", country: "Samoa", region: "Oceania", timeZone: "Pacific/Apia" },
    { id: "san-marino", name: "San Marino", country: "San Marino", region: "Europe", timeZone: "Europe/San_Marino" },
    { id: "sao-tome", name: "Sao Tome", country: "Sao Tome and Principe", region: "Africa", timeZone: "Africa/Sao_Tome" },
    { id: "riyadh", name: "Riyadh", country: "Saudi Arabia", region: "Middle East", timeZone: "Asia/Riyadh" },
    { id: "dakar", name: "Dakar", country: "Senegal", region: "Africa", timeZone: "Africa/Dakar" },
    { id: "belgrade", name: "Belgrade", country: "Serbia", region: "Europe", timeZone: "Europe/Belgrade" },
    { id: "victoria-sc", name: "Victoria", country: "Seychelles", region: "Africa", timeZone: "Indian/Mahe" },
    { id: "freetown", name: "Freetown", country: "Sierra Leone", region: "Africa", timeZone: "Africa/Freetown" },
    { id: "singapore", name: "Singapore", country: "Singapore", region: "Asia", timeZone: "Asia/Singapore" },
    { id: "bratislava", name: "Bratislava", country: "Slovakia", region: "Europe", timeZone: "Europe/Bratislava" },
    { id: "ljubljana", name: "Ljubljana", country: "Slovenia", region: "Europe", timeZone: "Europe/Ljubljana" },
    { id: "honiara", name: "Honiara", country: "Solomon Islands", region: "Oceania", timeZone: "Pacific/Guadalcanal" },
    { id: "mogadishu", name: "Mogadishu", country: "Somalia", region: "Africa", timeZone: "Africa/Mogadishu" },
    { id: "johannesburg", name: "Johannesburg", country: "South Africa", region: "Africa", timeZone: "Africa/Johannesburg" },
    { id: "cape-town", name: "Cape Town", country: "South Africa", region: "Africa", timeZone: "Africa/Johannesburg" },
    { id: "juba", name: "Juba", country: "South Sudan", region: "Africa", timeZone: "Africa/Juba" },
    { id: "madrid", name: "Madrid", country: "Spain", region: "Europe", timeZone: "Europe/Madrid" },
    { id: "las-palmas", name: "Las Palmas (Canary Islands)", country: "Spain", region: "Europe", timeZone: "Atlantic/Canary" },
    { id: "colombo", name: "Colombo", country: "Sri Lanka", region: "Asia", timeZone: "Asia/Colombo" },
    { id: "khartoum", name: "Khartoum", country: "Sudan", region: "Africa", timeZone: "Africa/Khartoum" },
    { id: "paramaribo", name: "Paramaribo", country: "Suriname", region: "Americas", timeZone: "America/Paramaribo" },
    { id: "stockholm", name: "Stockholm", country: "Sweden", region: "Europe", timeZone: "Europe/Stockholm" },
    { id: "zurich", name: "Zurich", country: "Switzerland", region: "Europe", timeZone: "Europe/Zurich" },
    { id: "geneva", name: "Geneva", country: "Switzerland", region: "Europe", timeZone: "Europe/Zurich" },
    { id: "damascus", name: "Damascus", country: "Syria", region: "Middle East", timeZone: "Asia/Damascus" },

    // T (11)
    { id: "dushanbe", name: "Dushanbe", country: "Tajikistan", region: "Asia", timeZone: "Asia/Dushanbe" },
    { id: "dar-es-salaam", name: "Dar es Salaam", country: "Tanzania", region: "Africa", timeZone: "Africa/Dar_es_Salaam" },
    { id: "bangkok", name: "Bangkok", country: "Thailand", region: "Asia", timeZone: "Asia/Bangkok" },
    { id: "dili", name: "Dili", country: "Timor-Leste", region: "Asia", timeZone: "Asia/Dili" },
    { id: "lome", name: "Lome", country: "Togo", region: "Africa", timeZone: "Africa/Lome" },
    { id: "nukualofa", name: "Nuku'alofa", country: "Tonga", region: "Oceania", timeZone: "Pacific/Tongatapu" },
    { id: "port-of-spain", name: "Port of Spain", country: "Trinidad and Tobago", region: "Americas", timeZone: "America/Port_of_Spain" },
    { id: "tunis", name: "Tunis", country: "Tunisia", region: "Africa", timeZone: "Africa/Tunis" },
    { id: "istanbul", name: "Istanbul", country: "Turkey", region: "Europe/Asia", timeZone: "Europe/Istanbul" },
    { id: "ankara", name: "Ankara", country: "Turkey", region: "Asia", timeZone: "Europe/Istanbul" },
    { id: "ashgabat", name: "Ashgabat", country: "Turkmenistan", region: "Asia", timeZone: "Asia/Ashgabat" },
    { id: "funafuti", name: "Funafuti", country: "Tuvalu", region: "Oceania", timeZone: "Pacific/Funafuti" },

    // U (7)
    { id: "kampala", name: "Kampala", country: "Uganda", region: "Africa", timeZone: "Africa/Kampala" },
    { id: "kyiv", name: "Kyiv", country: "Ukraine", region: "Europe", timeZone: "Europe/Kyiv" },
    { id: "dubai", name: "Dubai", country: "United Arab Emirates", region: "Middle East", timeZone: "Asia/Dubai" },
    { id: "abu-dhabi", name: "Abu Dhabi", country: "United Arab Emirates", region: "Middle East", timeZone: "Asia/Dubai" },
    { id: "london", name: "London", country: "United Kingdom", region: "Europe", timeZone: "Europe/London" },
    { id: "edinburgh", name: "Edinburgh", country: "United Kingdom", region: "Europe", timeZone: "Europe/London" },
    { id: "new-york", name: "New York", country: "United States", region: "Americas", timeZone: "America/New_York" },
    { id: "chicago", name: "Chicago", country: "United States", region: "Americas", timeZone: "America/Chicago" },
    { id: "denver", name: "Denver", country: "United States", region: "Americas", timeZone: "America/Denver" },
    { id: "phoenix", name: "Phoenix", country: "United States", region: "Americas", timeZone: "America/Phoenix" },
    { id: "los-angeles", name: "Los Angeles", country: "United States", region: "Americas", timeZone: "America/Los_Angeles" },
    { id: "anchorage", name: "Anchorage", country: "United States", region: "Americas", timeZone: "America/Anchorage" },
    { id: "honolulu", name: "Honolulu", country: "United States", region: "Pacific", timeZone: "Pacific/Honolulu" },
    { id: "montevideo", name: "Montevideo", country: "Uruguay", region: "Americas", timeZone: "America/Montevideo" },
    { id: "tashkent", name: "Tashkent", country: "Uzbekistan", region: "Asia", timeZone: "Asia/Tashkent" },

    // V (3)
    { id: "port-vila", name: "Port Vila", country: "Vanuatu", region: "Oceania", timeZone: "Pacific/Efate" },
    { id: "caracas", name: "Caracas", country: "Venezuela", region: "Americas", timeZone: "America/Caracas" },
    { id: "hanoi", name: "Hanoi", country: "Vietnam", region: "Asia", timeZone: "Asia/Bangkok" },
    { id: "ho-chi-minh", name: "Ho Chi Minh City", country: "Vietnam", region: "Asia", timeZone: "Asia/Ho_Chi_Minh" },

    // Y (1)
    { id: "sanaa", name: "Sanaa", country: "Yemen", region: "Middle East", timeZone: "Asia/Aden" },

    // Z (2)
    { id: "lusaka", name: "Lusaka", country: "Zambia", region: "Africa", timeZone: "Africa/Lusaka" },
    { id: "harare", name: "Harare", country: "Zimbabwe", region: "Africa", timeZone: "Africa/Harare" }
  ];

  global.UN_CITIES = UN_CITIES;
  global.UN_COUNTRY_COUNT = new Set(UN_CITIES.map((c) => c.country)).size;
})(window);
