// Built-in question banks for Trivia Showdown (landhllc.com/trivia). Used by the big screen, and by the
// server so AI-written questions don't repeat these. Each row: question, right answer, three wrong answers,
// and an optional fact shown after the answer.
(()=>{
const LEVELS={
  easy:{name:'Popcorn',desc:'Easy. Family favorites everyone knows.',pts:100,qs:[
    ['In Finding Nemo, what kind of fish is Nemo?','Clownfish','Angelfish','Pufferfish','Goldfish'],
    ['Which wizard school does Harry Potter attend?','Hogwarts','Durmstrang','Beauxbatons','Ilvermorny'],
    ['In The Wizard of Oz (1939), what color are Dorothy\'s slippers?','Ruby red','Silver','Gold','Emerald green','They were silver in the book. The film made them ruby to show off Technicolor.'],
    ['What is the name of the cowboy doll in Toy Story?','Woody','Buzz','Rex','Hamm'],
    ['In Frozen, what is the name of the snowman?','Olaf','Sven','Kristoff','Hans'],
    ['Which superhero is known as the Man of Steel?','Superman','Iron Man','Batman','Captain America'],
    ['What kind of creatures are brought back to life in Jurassic Park?','Dinosaurs','Woolly mammoths','Dragons','Sabertooth cats'],
    ['Who played Jack in Titanic (1997)?','Leonardo DiCaprio','Brad Pitt','Matt Damon','Tom Cruise'],
    ['In Star Wars, who turns out to be Luke Skywalker\'s father?','Darth Vader (Anakin Skywalker)','Obi-Wan Kenobi','Han Solo','Yoda','Anakin Skywalker became Darth Vader, so either name is right.'],
    ['What color is Shrek?','Green','Blue','Brown','Orange'],
    ['Which movie has the line "There\'s no place like home"?','The Wizard of Oz','Home Alone','E.T. the Extra-Terrestrial','Up'],
    ['In Home Alone, what is the name of the boy left behind?','Kevin','Kyle','Kenny','Kurt'],
    ['In Up, what lifts Carl\'s house into the sky?','Balloons','A rocket','A tornado','A flock of birds'],
    ['Which movie is about a rat who dreams of being a chef in Paris?','Ratatouille','Flushed Away','Mouse Hunt','Stuart Little'],
    ['In The Lion King, what is Simba\'s father\'s name?','Mufasa','Scar','Rafiki','Zazu'],
    ['What does Indiana Jones famously carry, along with his hat?','A bullwhip','A bow and arrows','A boomerang','A lasso'],
    ['What kind of creature is Chewbacca?','A Wookiee','An Ewok','A Jawa','A Hutt'],
    ['Which movie features a giant shark terrorizing Amity Island?','Jaws','The Meg','Deep Blue Sea','Piranha'],
    ['In Back to the Future, which car becomes a time machine?','A DeLorean','A Corvette','A Mustang','A Porsche 911'],
    ['What is the name of the princess who marries Shrek?','Fiona','Aurora','Belle','Jasmine'],
    ['In Monsters, Inc., what powers the city of Monstropolis at the start?','Kids\' screams','Solar panels','Bad dreams','Candy'],
    ['What is Batman\'s real name?','Bruce Wayne','Clark Kent','Peter Parker','Tony Stark'],
    ['Who plays Iron Man in the Marvel movies?','Robert Downey Jr.','Chris Evans','Chris Hemsworth','Mark Ruffalo'],
    ['In Finding Nemo, what is Nemo\'s dad\'s name?','Marlin','Gill','Crush','Bruce'],
    ['What food do the Minions love most?','Bananas','Apples','Cookies','Pizza'],
  ]},
  medium:{name:'Matinee',desc:'Medium. Classic lines and big hits.',pts:200,qs:[
    ['What candy does Elliott use to lure E.T.?','Reese\'s Pieces','M&M\'s','Skittles','Jelly beans','Sales of Reese\'s Pieces jumped after the movie came out.'],
    ['In The Godfather, what does a Hollywood producer wake up to find in his bed?','A horse\'s head','A dead fish','A snake','A pile of cash'],
    ['What is the name of the hotel in The Shining?','The Overlook','The Stanley','The Bates Motel','The Grand Budapest'],
    ['In Forrest Gump, life is like a box of what?','Chocolates','Crayons','Surprises','Cereal'],
    ['Which movie won the very first Oscar for Best Animated Feature?','Shrek','Monsters, Inc.','Spirited Away','Ice Age','It won at the 2002 ceremony, beating Monsters, Inc.'],
    ['In The Matrix, which pill does Neo take?','The red pill','The blue pill','The green pill','The white pill'],
    ['What is the name of the African nation in Black Panther?','Wakanda','Zamunda','Genovia','Sokovia'],
    ['Who directed Jurassic Park?','Steven Spielberg','James Cameron','George Lucas','Ridley Scott'],
    ['Finish the line from Jaws: "You\'re gonna need a bigger..."','Boat','Net','Gun','Hook'],
    ['In Casablanca, what is the name of Rick\'s nightclub?','Rick\'s Café Américain','The Blue Parrot','The Copacabana','The Stork Club'],
    ['How many Infinity Stones are there in the Marvel movies?','Six','Five','Seven','Four'],
    ['Which movie features the line "I\'ll be back"?','The Terminator','RoboCop','Predator','Total Recall'],
    ['In The Princess Bride, Inigo Montoya says "You killed my father." What comes next?','Prepare to die','Now surrender','Run while you can','You will pay'],
    ['In Toy Story, what is the name of the boy who owns the toys?','Andy','Sid','Bonnie','Al'],
    ['In The Lion King, what does "Hakuna Matata" mean?','No worries','Be happy','Good luck','Stay strong'],
    ['Who played Hermione Granger in the Harry Potter movies?','Emma Watson','Emma Stone','Emma Roberts','Keira Knightley'],
    ['What giant creature stomps through New York at the end of Ghostbusters (1984)?','The Stay Puft Marshmallow Man','A giant Twinkie','The Statue of Liberty','Slimer'],
    ['In Raiders of the Lost Ark, what is Indiana Jones afraid of?','Snakes','Spiders','Rats','Bats'],
    ['In what year did the original Star Wars come out?','1977','1975','1979','1981'],
    ['Which movie made "My Heart Will Go On" famous?','Titanic','The Bodyguard','Armageddon','Pearl Harbor'],
    ['In The Sound of Music, how many von Trapp children are there?','Seven','Five','Six','Eight'],
    ['In Mean Girls, on Wednesdays they wear what color?','Pink','Black','Red','Plaid'],
    ['Who is the voice of Woody in Toy Story?','Tom Hanks','Tim Allen','Billy Crystal','Robin Williams'],
    ['What is the name of Dorothy\'s dog in The Wizard of Oz?','Toto','Rex','Benji','Lassie'],
    ['In Willy Wonka & the Chocolate Factory (1971), who works in the factory?','Oompa-Loompas','Munchkins','Minions','Smurfs'],
  ]},
  hard:{name:'Director\'s cut',desc:'Hard. Details only real fans catch.',pts:300,qs:[
    ['What was the first feature film made entirely with computer animation?','Toy Story','A Bug\'s Life','Antz','Shrek','It came out in 1995.'],
    ['Which movie won Best Picture at the 1998 Oscars?','Titanic','Good Will Hunting','As Good as It Gets','L.A. Confidential'],
    ['In Citizen Kane, what is "Rosebud"?','A sled','A horse','A lost love','A rose garden','It is the last word Kane says.'],
    ['Who directed Pulp Fiction?','Quentin Tarantino','Martin Scorsese','Guy Ritchie','Robert Rodriguez'],
    ['In Back to the Future, how fast must the DeLorean go to travel through time?','88 mph','77 mph','99 mph','100 mph'],
    ['Heath Ledger won an Oscar for playing the Joker in which movie?','The Dark Knight','Batman Begins','The Dark Knight Rises','Joker'],
    ['In The Silence of the Lambs, Hannibal Lecter says he ate a census taker\'s liver with what?','Fava beans and a nice Chianti','Mashed potatoes and a Merlot','Garlic bread and a Pinot','Rice and warm sake'],
    ['In what year is Raiders of the Lost Ark set?','1936','1942','1929','1945'],
    ['What is the name of the computer in 2001: A Space Odyssey?','HAL 9000','MU-TH-UR','Skynet','WOPR'],
    ['In The Shawshank Redemption, whose poster is covering the tunnel when it is found?','Raquel Welch','Rita Hayworth','Marilyn Monroe','Jane Fonda','Rita Hayworth and Marilyn Monroe hung there first.'],
    ['What is the name of the town in It\'s a Wonderful Life?','Bedford Falls','Pottersville','Hill Valley','Mayberry','Pottersville is what it becomes in the world without George.'],
    ['Who composed the music for Jaws, Star Wars and Jurassic Park?','John Williams','Hans Zimmer','Danny Elfman','James Horner'],
    ['Which Jurassic Park dinosaur\'s name means roughly "swift thief"?','Velociraptor','Dilophosaurus','Gallimimus','Tyrannosaurus'],
    ['What is the name of the corporation in the Alien movies?','Weyland-Yutani','Cyberdyne Systems','Tyrell Corporation','Omni Consumer Products'],
    ['Which movie has the line "Frankly, my dear, I don\'t give a damn"?','Gone with the Wind','Casablanca','Citizen Kane','The Philadelphia Story'],
    ['In Inception, what does Cobb use as his totem?','A spinning top','A chess piece','A loaded die','A coin','The top first belonged to his wife, Mal.'],
    ['Which Alfred Hitchcock movie has the famous shower scene?','Psycho','Vertigo','The Birds','Rear Window'],
    ['What is the first rule of Fight Club?','You do not talk about Fight Club','No shirts, no shoes','Only two guys to a fight','Fights go on as long as they have to'],
    ['What was the first official James Bond movie?','Dr. No','From Russia with Love','Goldfinger','Thunderball'],
    ['In WALL-E, what is the name of the giant spaceship where humans live?','The Axiom','The Nostromo','The Enterprise','Discovery One'],
    ['Which movie is set in the town of Hill Valley?','Back to the Future','Gremlins','E.T. the Extra-Terrestrial','The Goonies'],
    ['Who played young Vito Corleone in The Godfather Part II?','Robert De Niro','Marlon Brando','Al Pacino','James Caan'],
    ['In The Princess Bride, what poison is in the battle of wits?','Iocane powder','Arsenic','Hemlock','Belladonna'],
    ['Which movie has the line "Here\'s looking at you, kid"?','Casablanca','Gone with the Wind','Roman Holiday','The Maltese Falcon'],
    ['In The Lord of the Rings, what is the name of Aragorn\'s reforged sword?','Andúril','Narsil','Sting','Glamdring','It is reforged from the shards of Narsil.'],
  ]},
  expert:{name:'Film buff',desc:'Expert. Oscar history and deep cuts.',pts:500,qs:[
    ['Which movie was the first to win all five top Oscars (Picture, Director, Actor, Actress, Screenplay)?','It Happened One Night','One Flew Over the Cuckoo\'s Nest','The Silence of the Lambs','Gone with the Wind','Only Cuckoo\'s Nest and The Silence of the Lambs have done it since.'],
    ['In Back to the Future, how much power does the flux capacitor need?','1.21 gigawatts','2.1 gigawatts','12.1 gigawatts','1.12 gigawatts'],
    ['Which movie won the very first Oscar for Best Picture?','Wings','Sunrise','The Jazz Singer','Metropolis','It won at the first ceremony, in 1929.'],
    ['Which 1927 movie is famous as the first feature film with spoken dialogue?','The Jazz Singer','Wings','The Broadway Melody','Steamboat Willie'],
    ['Who directed Seven Samurai?','Akira Kurosawa','Yasujirō Ozu','Hayao Miyazaki','Kenji Mizoguchi'],
    ['What was the first movie not in English to win Best Picture?','Parasite','Roma','Crouching Tiger, Hidden Dragon','Life Is Beautiful','It won at the 2020 ceremony.'],
    ['Who is the only person to win four Oscars for Best Actress?','Katharine Hepburn','Meryl Streep','Frances McDormand','Ingrid Bergman'],
    ['Citizen Kane was loosely based on which newspaper tycoon?','William Randolph Hearst','Joseph Pulitzer','Howard Hughes','Rupert Murdoch'],
    ['Which movie tied Ben-Hur and Titanic with 11 Oscar wins?','The Return of the King','Gone with the Wind','West Side Story','Schindler\'s List'],
    ['Blade Runner is based on a novel by which author?','Philip K. Dick','Isaac Asimov','William Gibson','Ray Bradbury','The novel is Do Androids Dream of Electric Sheep?'],
    ['Who directed Spirited Away?','Hayao Miyazaki','Isao Takahata','Mamoru Hosoda','Satoshi Kon'],
    ['In 2001: A Space Odyssey, what song does HAL sing as he is shut down?','Daisy Bell','The Blue Danube','Moon River','Over the Rainbow','An IBM computer sang it in 1961, one of the first songs ever sung by a computer.'],
    ['What is the name of Quint\'s boat in Jaws?','The Orca','The Pequod','The Andrea Gail','The Nautilus'],
    ['In Casablanca, which song does Ilsa ask Sam to play?','As Time Goes By','La Marseillaise','Moonlight Serenade','Night and Day'],
    ['What nickname did the crew give the mechanical shark in Jaws?','Bruce','Jaws','Steven','Chief','It was reportedly named after Steven Spielberg\'s lawyer.'],
    ['Who was the first Black actor to win the Oscar for Best Actor?','Sidney Poitier','Denzel Washington','James Earl Jones','Harry Belafonte','He won for Lilies of the Field.'],
    ['Who was the first woman to win the Oscar for Best Director?','Kathryn Bigelow','Chloé Zhao','Jane Campion','Sofia Coppola','She won for The Hurt Locker.'],
    ['What does Darth Vader actually say in The Empire Strikes Back?','"No, I am your father."','"Luke, I am your father."','"I am your father, Luke."','"Search your feelings, I am your father."'],
    ['In The Godfather, which fruit often shows up before something bad happens?','Oranges','Apples','Lemons','Grapes'],
    ['In the James Bond movies, what does Q stand for?','Quartermaster','Quantum','Quality','Queen\'s agent'],
    ['In The Big Lebowski, what is The Dude\'s drink of choice?','White Russians','Martinis','Old Fashioneds','Margaritas'],
    ['What is the name of the Wookiee home planet?','Kashyyyk','Endor','Tatooine','Dagobah','It is seen on screen in Revenge of the Sith.'],
    ['Which Stanley Kubrick movie has scenes lit only by candlelight?','Barry Lyndon','Paths of Glory','Spartacus','Eyes Wide Shut','Kubrick used special lenses made for NASA.'],
    ['Who played Marty McFly before Michael J. Fox took over the role?','Eric Stoltz','Matthew Broderick','Ralph Macchio','C. Thomas Howell','He filmed for several weeks before he was replaced.'],
    ['In Jurassic Park, which dinosaur spits venom?','Dilophosaurus','Compsognathus','Gallimimus','Velociraptor'],
  ]},
};

const XMAS={
  easy:{desc:"Easy. Holiday favorites the whole family knows.",qs:[
    ["In Home Alone, where is the McCallister family flying when they leave Kevin behind?","Paris","London","Rome","New York"],
    ["In Elf, what is the name of Will Ferrell's character?","Buddy","Jovie","Walter","Leon"],
    ["In How the Grinch Stole Christmas, what is the name of the Grinch's dog?","Max","Rex","Spot","Buster"],
    ["In A Christmas Story, what does Ralphie want for Christmas?","A Red Ryder BB gun","A new bike","A sled","A toy train"],
    ["Which movie is about a boy defending his house from two burglars while his family is away?","Home Alone","Jingle All the Way","The Santa Clause","Elf"],
    ["Which actor becomes Santa in The Santa Clause?","Tim Allen","Steve Martin","Chevy Chase","Vince Vaughn"],
    ["In Elf, Buddy travels from the North Pole to which city?","New York City","Chicago","Boston","Los Angeles"],
    ["What color is the Grinch?","Green","Red","Blue","Purple"],
    ["In A Christmas Story, what does Flick get stuck to a frozen flagpole?","His tongue","His mitten","His scarf","His lunchbox"],
    ["In The Nightmare Before Christmas, Jack Skellington is the Pumpkin King of which town?","Halloween Town","Christmas Town","Spook City","Ghost Hollow"],
    ["In The Polar Express, what does the boy choose as the first gift of Christmas?","A bell from Santa's sleigh","A snow globe","A golden ticket","A teddy bear"],
    ["In A Christmas Carol, what is Scrooge's first name?","Ebenezer","Jacob","Bob","Fred"],
  ]},
  medium:{desc:"Medium. Famous lines and the people behind them.",qs:[
    ["In Elf, what are the four main food groups for elves?","Candy, candy canes, candy corn and syrup","Cookies, cocoa, candy and pie","Gingerbread, milk, candy and sprinkles","Sugar, frosting, fudge and marshmallows"],
    ["In Home Alone (1990), what do the two burglars call themselves?","The Wet Bandits","The Night Bandits","The Sneaky Bandits","The Christmas Crooks"],
    ["In Miracle on 34th Street, which department store hires Kris Kringle as its Santa?","Macy's","Sears","Bloomingdale's","Saks"],
    ["In It's a Wonderful Life, what happens every time a bell rings?","An angel gets his wings","A child makes a wish","Santa reads a letter","A star falls"],
    ["In It's a Wonderful Life, what is the name of George Bailey's guardian angel?","Clarence","Gabriel","Henry","Michael"],
    ["In A Christmas Story, what prize does Ralphie's dad win?","A leg lamp","A bowling trophy","A turkey","A new furnace"],
    ["In A Christmas Story, what is everyone's warning about the BB gun?","You'll shoot your eye out","You'll break a window","You'll hurt the dog","You'll scare the neighbors"],
    ["In Elf, what is the name of the department store where Buddy works?","Gimbels","Macy's","Wanamaker's","FAO Schwarz"],
    ["Who plays the Grinch in How the Grinch Stole Christmas (2000)?","Jim Carrey","Mike Myers","Robin Williams","Eddie Murphy"],
    ["In The Polar Express, which actor voices the conductor?","Tom Hanks","Tim Allen","Robin Williams","Jim Carrey"],
    ["In The Muppet Christmas Carol, who plays Bob Cratchit?","Kermit the Frog","Fozzie Bear","Gonzo","Rizzo the Rat"],
    ["In White Christmas (1954), who sings the song “White Christmas”?","Bing Crosby","Frank Sinatra","Dean Martin","Perry Como"],
    ["In Jingle All the Way, what toy is Arnold Schwarzenegger desperate to buy?","A Turbo-Man doll","A Buzz Lightyear","A Power Ranger","A Tickle Me Elmo"],
    ["Who plays the TV executive Frank Cross in Scrooged?","Bill Murray","Chevy Chase","Steve Martin","Dan Aykroyd"],
    ["In Gremlins, what must you never do to a mogwai after midnight?","Feed it","Give it a bath","Let it outside","Play it music"],
    ["Who plays Jovie in Elf?","Zooey Deschanel","Amy Adams","Kristen Bell","Emma Stone"],
    ["In The Polar Express, what word ends up punched into the boy's ticket?","Believe","Dream","Hope","Trust"],
    ["In A Christmas Carol, what is the name of Scrooge's dead business partner?","Jacob Marley","Bob Cratchit","Mr. Fezziwig","Tiny Tim"],
  ]},
  hard:{desc:"Hard. Deep cuts for holiday movie experts.",qs:[
    ["In Home Alone, what is the gangster movie Kevin plays to scare people off?","Angels with Filthy Souls","Angels with Dirty Faces","Guns of the City","Kiss Me Deadly","It was made up for Home Alone, as a send-up of the real 1938 film Angels with Dirty Faces."],
    ["In Love Actually, Billy Mack's Christmas single is a remake of which song?","Love Is All Around","Last Christmas","Wonderful Christmastime","Stay Another Day"],
    ["Who plays Buddy's father, Walter Hobbs, in Elf?","James Caan","Ed Asner","Bob Newhart","Peter Dinklage","Ed Asner plays Santa, and Bob Newhart plays Papa Elf."],
    ["In It's a Wonderful Life, how much money goes missing from the Building and Loan?","$8,000","$5,000","$10,000","$800"],
    ["In A Christmas Story, what does Ralphie's secret decoder message say?","Be sure to drink your Ovaltine","Eat your vegetables","Merry Christmas to all","Listen to your mother"],
    ["In Home Alone, what do the neighborhood kids call Kevin's scary next-door neighbor?","Old Man Marley","Old Man Potter","Old Man Grimes","Old Man Hector"],
    ["In Home Alone 2, what toy store does Kevin visit in New York?","Duncan's Toy Chest","FAO Schwarz","Toys R Us","Kringle's Toy Shop"],
    ["In what year did the original Miracle on 34th Street come out?","1947","1951","1939","1955"],
    ["Who directed The Nightmare Before Christmas?","Henry Selick","Wes Anderson","Chris Columbus","Robert Zemeckis","Tim Burton came up with the story and produced it."],
    ["In Home Alone, what is the name of the pizza place Kevin orders from?","Little Nero's","Big Tony's","Luigi's","Pizza Palace"],
    ["In The Santa Clause, what is the name of Scott Calvin's son?","Charlie","Bernard","Neal","Kevin"],
    ["In White Christmas (1954), the inn the characters save is in which state?","Vermont","New Hampshire","Maine","Connecticut"],
  ]},
};
const DIEHARD={
  easy:{desc:"Easy. You've seen it every Christmas.",qs:[
    ["Who plays John McClane?","Bruce Willis","Mel Gibson","Arnold Schwarzenegger","Sylvester Stallone"],
    ["What is the name of the skyscraper where Die Hard takes place?","Nakatomi Plaza","Takagi Tower","Nakamura Center","Century Tower"],
    ["In which city does Die Hard take place?","Los Angeles","New York","Chicago","Miami"],
    ["What night does Die Hard take place on?","Christmas Eve","New Year's Eve","Thanksgiving","The Fourth of July"],
    ["Who plays Hans Gruber?","Alan Rickman","Jeremy Irons","Gary Oldman","Ralph Fiennes"],
    ["What is John McClane's job?","A New York City cop","An FBI agent","A firefighter","A security guard"],
    ["What is McClane missing for most of the movie?","His shoes","His gun","His badge","His watch"],
    ["What is the name of McClane's wife?","Holly","Karen","Jennifer","Lucy"],
    ["What is McClane's famous catchphrase?","Yippee-ki-yay","Hasta la vista","Go ahead, make my day","I'll be back"],
    ["What does Argyle drive McClane around in?","A limousine","A taxi","A bus","A pickup truck"],
    ["Where is Hans Gruber from?","Germany","Russia","England","Austria"],
  ]},
  medium:{desc:"Medium. Names, lines and the little details.",qs:[
    ["What last name does Holly use at Nakatomi?","Gennero","Takagi","Ellis","Powell"],
    ["Who is the cop outside the building who keeps McClane going over the radio?","Sgt. Al Powell","Dwayne Robinson","Agent Johnson","Argyle"],
    ["What is Al Powell buying at the convenience store when he gets the call?","Twinkies","Donuts","Hot dogs","Candy bars"],
    ["What is the name of the limo driver?","Argyle","Ellis","Theo","Karl"],
    ["Which member of Hans's crew is the computer expert who cracks the vault?","Theo","Karl","Tony","Fritz"],
    ["What name does McClane give Hans over the radio?","Roy","Rambo","Duke","Butch","He says he was always partial to Roy Rogers."],
    ["What does McClane write on a dead terrorist's sweatshirt?","Now I have a machine gun. Ho ho ho.","Merry Christmas from John","You're next, Hans","Santa's coming for you"],
    ["What does McClane's seatmate on the plane tell him to do to get over the flight?","Make fists with his toes","Drink a glass of water","Lie on the floor","Stretch his arms"],
    ["Which Nakatomi executive tries to make his own deal with Hans?","Ellis","Takagi","Harry","Theo"],
    ["What is funny about the two FBI agents' names?","They're both named Johnson","They're Smith and Jones","They're both named Miller","They're Brown and Green"],
    ["Who plays Sgt. Al Powell?","Reginald VelJohnson","Danny Glover","Carl Weathers","Morgan Freeman"],
    ["At the end, what does McClane unclasp so Hans falls?","Holly's Rolex watch","Hans's belt","Holly's necklace","A rope"],
    ["What is taped to McClane's back in the final showdown?","A pistol","A grenade","A radio","A knife"],
    ["What does McClane tie around his waist before he jumps off the roof?","A fire hose","A rope","Christmas lights","An extension cord"],
  ]},
  hard:{desc:"Hard. For people who quote it all year.",qs:[
    ["What is Hans Gruber really after?","$640 million in bearer bonds","$100 million in gold","A case of diamonds","Secret Nakatomi plans"],
    ["Who plays Karl, the terrorist out for revenge?","Alexander Godunov","Dolph Lundgren","Rutger Hauer","Jürgen Prochnow","He was a ballet dancer before he acted."],
    ["Die Hard is based on which novel?","Nothing Lasts Forever","The Detective","First Blood","Red Heat","Roderick Thorp wrote it in 1979."],
    ["In what year did Die Hard come out?","1988","1986","1990","1984"],
    ["What song is playing in the limo on the way to Nakatomi Plaza?","Christmas in Hollis","Jingle Bell Rock","Run Rudolph Run","Rockin' Around the Christmas Tree"],
    ["Who directed Die Hard?","John McTiernan","Renny Harlin","Richard Donner","Tony Scott","Renny Harlin directed Die Hard 2."],
    ["What opens the vault's last lock?","The FBI cutting the building's power","A code from Takagi","A key from Ellis","A bomb on the door"],
    ["Why hasn't Al Powell fired his gun in years?","He accidentally shot a kid","He was badly hurt","He works a desk now","He failed his gun test"],
    ["When Hans runs into McClane, he pretends to be a hostage. What name does he give?","Bill Clay","Bob Smith","Tom Jones","Jim Rhodes"],
    ["Hans admires Takagi's suit. Who made it?","John Phillips, London","Armani","Brioni","Hugo Boss"],
  ]},
};
const GRISWOLD={
  easy:{desc:"Easy. Merry Christmas, Griswolds!",qs:[
    ["Who plays Clark Griswold?","Chevy Chase","Steve Martin","Bill Murray","John Candy"],
    ["What is the family's last name?","Griswold","Grisham","Gruber","Grimes"],
    ["What does Cousin Eddie show up in?","An RV","A station wagon","A pickup truck","A minivan"],
    ["Who plays Cousin Eddie?","Randy Quaid","Dennis Quaid","John Candy","Rick Moranis"],
    ["What does Clark plan to build with his Christmas bonus?","A swimming pool","A hot tub","A new garage","A tree house"],
    ["What does Clark get instead of a Christmas bonus?","A Jelly of the Month Club membership","A Fruit of the Month Club membership","A frozen turkey","A gift card"],
    ["What animal jumps out of the Christmas tree?","A squirrel","A raccoon","A cat","A bird"],
    ["Who does Cousin Eddie kidnap and bring to the house?","Clark's boss","The mailman","The neighbor","A police officer"],
    ["Where does Clark get locked in while he hides the presents?","The attic","The basement","The garage","The car"],
    ["What does Aunt Bethany wrap up as a gift?","Her cat","Her dentures","A fruitcake","A clock"],
    ["What does Clark cover the outside of the house with?","Thousands of Christmas lights","Inflatable snowmen","Fake snow","Giant candy canes"],
  ]},
  medium:{desc:"Medium. You know Snots by name.",qs:[
    ["How many lights does Clark put on the house?","25,000","10,000","50,000","100,000","He bragged they were imported Italian twinkle lights."],
    ["What did Clark forget to bring to get the tree?","A saw","An ax","Gloves","Rope"],
    ["What are the names of the yuppie neighbors?","Todd and Margo","Ted and Marge","Tom and Mary","Tim and Megan"],
    ["What does Aunt Bethany recite when she's asked to say grace?","The Pledge of Allegiance","The Lord's Prayer","Twas the Night Before Christmas","The national anthem"],
    ["What sets the Christmas tree on fire?","Uncle Lewis's cigar","A candle","Clark's lights","Eddie's lighter"],
    ["What is the name of Cousin Eddie's dog?","Snots","Rocky","Bucky","Sparky"],
    ["What does Clark put on his sled to make it go faster?","A silicone-based kitchen lubricant","Butter","Ski wax","Motor oil"],
    ["What does Eddie empty into the storm drain?","His RV's toilet tank","Motor oil","A bowl of eggnog","Old paint"],
    ["Clark and Eddie drink eggnog out of mugs shaped like what?","Moose heads","Santa Claus","Reindeer","Snowmen"],
    ["Christmas Vacation is which movie in the Vacation series?","The third","The second","The fourth","The first"],
    ["Who plays Audrey Griswold?","Juliette Lewis","Winona Ryder","Alicia Silverstone","Christina Applegate"],
  ]},
  hard:{desc:"Hard. Hallelujah, you know it cold.",qs:[
    ["Who plays Rusty Griswold?","Johnny Galecki","Anthony Michael Hall","Ethan Embry","Jason Lively","He later starred in The Big Bang Theory."],
    ["What is the name of Clark's boss?","Frank Shirley","Bill Lewis","Roger Ellis","Mr. Hammond"],
    ["Who wrote Christmas Vacation?","John Hughes","Harold Ramis","Chris Columbus","Ivan Reitman"],
    ["Who directed Christmas Vacation?","Jeremiah Chechik","Harold Ramis","John Hughes","Amy Heckerling","Harold Ramis directed the first Vacation, and Amy Heckerling directed European Vacation."],
    ["In what year did Christmas Vacation come out?","1989","1987","1991","1985"],
    ["What product is Clark working on to keep cereal from getting soggy?","A non-nutritive cereal varnish","A crunch coating","A milk shield","A soggy stopper"],
    ["Why don't the lights come on when Clark first plugs them in?","A switch in the garage is turned off","A fuse blows","One bulb is out","A squirrel chewed a wire"],
    ["What are the names of Cousin Eddie's kids at the house?","Rocky and Ruby Sue","Bobby and Sue Ellen","Billy and Mary Jo","Ricky and Lou Ann"],
    ["Who plays Ellen Griswold?","Beverly D'Angelo","Diane Keaton","Mary Steenburgen","Catherine O'Hara"],
  ]},
};
const PACKS={
  classics:{name:'Movie classics',desc:'All-time favorites, from family films to Oscar history.',levels:LEVELS},
  christmas:{name:'Christmas movies',desc:'Home Alone, Elf, A Christmas Story and more.',levels:XMAS},
  diehard:{name:'Die Hard',desc:'Only Die Hard (1988). Yippee-ki-yay.',levels:DIEHARD},
  griswold:{name:'Christmas Vacation',desc:'Only National Lampoon\'s Christmas Vacation (1989).',levels:GRISWOLD},
};
// More questions, one per line: question | right answer | wrong | wrong | wrong | optional fact
const add=(pack,level,text)=>PACKS[pack].levels[level].qs.push(...text.trim().split('\n').map(l=>l.split('|').map(x=>x.trim())));
Object.assign(PACKS,{
  kungfupanda:{name:'Kung Fu Panda',desc:'Po, Shifu and the Furious Five. Skadoosh.',levels:{
    easy:{desc:"Easy. For everyone who's seen it once.",qs:[]},medium:{desc:'Medium. You know the Furious Five by name.',qs:[]},hard:{desc:'Hard. For true dragon warriors.',qs:[]}}},
  guns:{name:'Guns',desc:'Safety, history and how they work.',levels:{
    easy:{desc:'Easy. Range day basics.',qs:[]},medium:{desc:'Medium. For regular shooters.',qs:[]},hard:{desc:'Hard. History and deep knowledge.',qs:[]}}},
  general:{name:'General knowledge',desc:'History, science, sports, music and food.',levels:{
    easy:{desc:'Easy. A little of everything.',qs:[]},medium:{desc:'Medium. Things you learned once.',qs:[]},hard:{desc:'Hard. For the know-it-all in the room.',qs:[]}}},
});
add('kungfupanda','easy',`
What kind of animal is Po?|A giant panda|A red panda|A brown bear|A polar bear
What kind of restaurant does Po's adoptive dad run?|A noodle shop|A tea house|A bakery|A steakhouse
What kind of animal is Mr. Ping?|A goose|A duck|A rabbit|A pig
Who is the voice of Po in the movies?|Jack Black|Seth Rogen|Kevin James|Will Ferrell
What is the name of the group of kung fu masters Po joins?|The Furious Five|The Fearless Five|The Fighting Four|The Super Six
What kind of animal is Tai Lung?|A snow leopard|A tiger|A lion|A wolf
What does Shifu use to get Po to train hard?|Food|Money|Music|Magic
What title is Po given in the first movie?|Dragon Warrior|Panda Master|Tiger King|Golden Hero
What kind of animal is Master Oogway?|A tortoise|A lizard|A rhino|An elephant
Which of these is a member of the Furious Five?|Monkey|Horse|Rabbit|Bear
In which country do the Kung Fu Panda movies take place?|China|Japan|Korea|Thailand
`);
add('kungfupanda','medium',`
What kind of animal is Master Shifu?|A red panda|A raccoon|A fox|A squirrel
What is written on the Dragon Scroll?|Nothing, it's blank and shiny|A recipe|A map|A secret spell
What is the secret ingredient in Mr. Ping's Secret Ingredient Soup?|Nothing|Ginger|Love|Garlic
What is the name of the valley Po lives in?|The Valley of Peace|The Valley of Dragons|Bamboo Valley|The Golden Valley
Who is the voice of Tigress?|Angelina Jolie|Lucy Liu|Scarlett Johansson|Cate Blanchett
Who is the voice of Master Shifu?|Dustin Hoffman|Robert De Niro|Morgan Freeman|Ben Kingsley
What word does Po say as he finishes Tai Lung with the Wuxi Finger Hold?|Skadoosh|Kapow|Hi-yah|Bazinga
In Kung Fu Panda 2, what kind of animal is the villain, Lord Shen?|A peacock|A crane|A swan|A vulture
Who is the voice of Monkey?|Jackie Chan|Jet Li|Chris Rock|Eddie Murphy
In Kung Fu Panda 3, who does Po meet?|His birth father|His twin brother|His grandfather|His son
Which of these animals is NOT one of the Furious Five?|Leopard|Crane|Viper|Mantis
`);
add('kungfupanda','hard',`
In what year did the first Kung Fu Panda come out?|2008|2006|2010|2004
What is the name of the prison that holds Tai Lung?|Chorh-Gom|Gongmen|Wu Dan|Jade Keep
Who is the voice of Tai Lung?|Ian McShane|Gary Oldman|Jeremy Irons|J.K. Simmons
Who is the voice of Lord Shen in Kung Fu Panda 2?|Gary Oldman|Ian McShane|Ralph Fiennes|Alan Rickman
What does Tai Lung use to pick the locks on his shackles?|A feather|A hairpin|A needle|A claw|It fell from Zeng, the messenger goose.
Who is the voice of Mantis?|Seth Rogen|David Cross|Jonah Hill|Paul Rudd
Who is the voice of Crane?|David Cross|Seth Rogen|Steve Carell|Will Arnett
What kind of animal is Kai, the villain of Kung Fu Panda 3?|A yak|A gorilla|A crocodile|A boar
Who is the voice of Po's birth father, Li Shan?|Bryan Cranston|John Goodman|Jeff Bridges|Kurt Russell
What kind of tree is Master Oogway standing by when he passes on?|A peach tree|A cherry tree|A willow|A bamboo grove
`);
add('guns','easy',`
What is the first rule of gun safety?|Treat every gun as if it's loaded|Always clean it after use|Only shoot outdoors|Keep one round in the chamber
Where should your finger be until you're ready to shoot?|Off the trigger|On the trigger|On the hammer|On the magazine
What two things should everyone wear at the range?|Eye and ear protection|Gloves and a hat|Boots and a vest|Knee and elbow pads
What does a shotgun usually fire?|Shells|Arrows|Darts|Musket balls
What part of the gun does the bullet leave from?|The muzzle|The breech|The butt|The bolt
What is a revolver's rotating part that holds the rounds?|The cylinder|The slide|The clip|The barrel
What is the part of a rifle that rests against your shoulder?|The stock|The grip|The sight|The muzzle
What do you line up with the target to aim?|The sights|The safety|The sling|The stock
What are clay pigeons used for?|Shotgun target shooting|Bird hunting decoys|Garden decoration|Cleaning barrels
What does a suppressor do?|Makes a gunshot quieter|Makes bullets faster|Holds more rounds|Reduces the gun's weight
`);
add('guns','medium',`
What does the "AR" in AR-15 stand for?|ArmaLite Rifle|Assault Rifle|Automatic Rifle|American Rifle|ArmaLite was the company that first designed it.
What are the spiral grooves inside a barrel called?|Rifling|Threading|Fluting|Knurling|They spin the bullet so it flies straight.
Which has the larger bore: a 12 gauge or a 20 gauge shotgun?|12 gauge|20 gauge|They're the same|It depends on the shell
Which country is Glock from?|Austria|Germany|Italy|Switzerland
Which country is Beretta from?|Italy|Spain|Austria|Brazil
What does ACP stand for in .45 ACP?|Automatic Colt Pistol|American Combat Pistol|Advanced Cartridge Powder|Army Corps Pistol
Which part of a cartridge does the firing pin strike?|The primer|The bullet|The powder|The casing mouth
What does a red dot sight project?|A dot only the shooter sees|A laser on the target|A beam of white light|Heat
What are the small round pellets fired from a shotgun called?|Shot|Slugs|Wads|Balls
`);
add('guns','hard',`
Who designed the M1911 pistol?|John Browning|Samuel Colt|John Garand|Eugene Stoner
Who designed the AR-15?|Eugene Stoner|John Browning|Gaston Glock|Bill Ruger
What does the "47" in AK-47 refer to?|The year 1947|Its caliber|Its magazine size|Its length in inches
What was the standard U.S. infantry rifle of World War II?|The M1 Garand|The M14|The M16|The Springfield 1861
Which pistol replaced the M1911 as the military's standard sidearm in 1985?|Beretta M9|SIG Sauer M17|Glock 19|Colt Python
Which rifle is often called "the gun that won the West"?|Winchester Model 1873|Henry Model 1860|Sharps Carbine|Springfield Trapdoor
What does a gun's twist rate of 1:7 mean?|The bullet turns once every 7 inches|The bullet turns 7 times an inch|The barrel has 7 grooves|The barrel is 7 inches long
How many grains are in one pound?|7,000|1,000|5,280|437|Bullets and powder are weighed in grains.
What inventor is known for an early hand-cranked rapid-fire gun patented in 1862?|Richard Gatling|Hiram Maxim|Samuel Colt|Oliver Winchester
What pistol cartridge was introduced for the Luger pistol in 1902?|9mm Parabellum|.45 ACP|.380 ACP|.38 Special
`);
add('general','easy',`
What is the largest planet in our solar system?|Jupiter|Saturn|Neptune|Earth
How many states are in the United States?|50|48|51|52
Who was the first president of the United States?|George Washington|Thomas Jefferson|John Adams|Abraham Lincoln
What is the capital of France?|Paris|Lyon|Nice|Marseille
How many legs does a spider have?|Eight|Six|Ten|Twelve
What fruit is guacamole made from?|Avocado|Lime|Green pepper|Cucumber
How many points is a touchdown worth, before the extra point?|6|7|3|5
What is the tallest animal in the world?|The giraffe|The elephant|The ostrich|The camel
Which ocean is the largest?|The Pacific|The Atlantic|The Indian|The Arctic
What do bees make?|Honey|Silk|Syrup|Milk
Who painted the Mona Lisa?|Leonardo da Vinci|Michelangelo|Vincent van Gogh|Pablo Picasso
What gas do people need to breathe to stay alive?|Oxygen|Helium|Carbon dioxide|Hydrogen
How many players from one team are on a basketball court at a time?|Five|Six|Seven|Nine
Which singer is known as the King of Rock and Roll?|Elvis Presley|Michael Jackson|Chuck Berry|Johnny Cash
What is frozen water called?|Ice|Steam|Dew|Fog
On which holiday do kids go trick-or-treating?|Halloween|Easter|Thanksgiving|Valentine's Day
How many sides does a hexagon have?|Six|Five|Seven|Eight
What is the main ingredient in hummus?|Chickpeas|Lentils|Black beans|Potatoes
Which country is home to the pyramids of Giza?|Egypt|Mexico|Greece|India
How many days are in a leap year?|366|365|364|367
What is a baby kangaroo called?|A joey|A kit|A cub|A calf
Which planet is known as the Red Planet?|Mars|Venus|Mercury|Jupiter
In which sport would you slam dunk?|Basketball|Tennis|Golf|Hockey
What are the primary colors of paint taught in school?|Red, yellow and blue|Red, green and blue|Orange, green and purple|Black, white and red
Which U.S. state is known as the Sunshine State?|Florida|California|Hawaii|Arizona
`);
add('general','medium',`
What is the chemical symbol for gold?|Au|Ag|Go|Gd
In what year did the Titanic sink?|1912|1905|1918|1923
What is the hardest natural substance on Earth?|Diamond|Quartz|Granite|Iron
Who wrote Romeo and Juliet?|William Shakespeare|Charles Dickens|Jane Austen|Mark Twain
What is the capital of Australia?|Canberra|Sydney|Melbourne|Perth
How many bones are in the adult human body?|206|186|226|306
Who was the first person to walk on the moon?|Neil Armstrong|Buzz Aldrin|John Glenn|Yuri Gagarin
What is the smallest U.S. state by area?|Rhode Island|Delaware|Connecticut|New Jersey
Which spice comes from the stigmas of a crocus flower?|Saffron|Turmeric|Paprika|Cumin
How many strings does a standard guitar have?|Six|Four|Five|Eight
Which Beatle played the drums as the band became famous?|Ringo Starr|George Harrison|Paul McCartney|John Lennon
What is the largest organ of the human body?|The skin|The liver|The lungs|The heart
How many minutes long is a regulation NFL game, not counting stoppages?|60|48|90|45
Which country gave the Statue of Liberty to the United States?|France|England|Italy|Spain
What is the only mammal that can truly fly?|The bat|The flying squirrel|The sugar glider|The flying lemur
Which U.S. president is on the $5 bill?|Abraham Lincoln|Andrew Jackson|Ulysses S. Grant|Alexander Hamilton
What is the longest bone in the human body?|The femur|The tibia|The humerus|The spine
In golf, what is one stroke under par called?|A birdie|An eagle|A bogey|An albatross
What type of pasta's name means "little worms" in Italian?|Vermicelli|Linguine|Farfalle|Penne
Which state was the 50th to join the United States?|Hawaii|Alaska|Arizona|New Mexico
What is the freezing point of water in Fahrenheit?|32 degrees|0 degrees|100 degrees|12 degrees
Which band recorded Bohemian Rhapsody?|Queen|The Beatles|Led Zeppelin|The Rolling Stones
What does a barometer measure?|Air pressure|Temperature|Wind speed|Humidity
Which desert covers much of northern Africa?|The Sahara|The Gobi|The Mojave|The Kalahari
`);
add('general','hard',`
Which element has the atomic number 1?|Hydrogen|Helium|Carbon|Oxygen
In what year did the Berlin Wall fall?|1989|1987|1991|1985
What is the capital of Canada?|Ottawa|Toronto|Montreal|Vancouver
Who was president of the United States during most of the Civil War?|Abraham Lincoln|Ulysses S. Grant|James Buchanan|Andrew Johnson
What is the smallest country in the world by area?|Vatican City|Monaco|San Marino|Liechtenstein
Who developed the first successful polio vaccine?|Jonas Salk|Louis Pasteur|Alexander Fleming|Edward Jenner
Which of these letters doesn't appear in the name of any U.S. state?|Q|Z|X|F
Which composer kept writing music after going deaf?|Ludwig van Beethoven|Wolfgang Amadeus Mozart|Johann Sebastian Bach|Frédéric Chopin
How many hearts does an octopus have?|Three|One|Two|Four
In which year did World War I begin?|1914|1912|1917|1918
What is the main alcohol in a mojito?|Rum|Vodka|Gin|Tequila
Who won the first Super Bowl, in January 1967?|Green Bay Packers|Kansas City Chiefs|Dallas Cowboys|Baltimore Colts
What is the deepest known point in the ocean?|Challenger Deep, in the Mariana Trench|The Puerto Rico Trench|The Java Trench|The Tonga Trench
Which artist painted The Starry Night?|Vincent van Gogh|Claude Monet|Paul Cézanne|Salvador Dalí
What is the study of mushrooms and other fungi called?|Mycology|Botany|Entomology|Zoology
What is the largest desert on Earth?|Antarctica|The Sahara|The Gobi|The Arabian|A desert is defined by low precipitation, not heat.
What does DNA stand for?|Deoxyribonucleic acid|Dinitrogen acid|Dynamic nucleic acid|Double nitrogen acid
Who wrote the novel 1984?|George Orwell|Aldous Huxley|Ray Bradbury|H.G. Wells
What was the first national park in the United States?|Yellowstone|Yosemite|Grand Canyon|Great Smoky Mountains
Which nut is used to make marzipan?|Almond|Walnut|Hazelnut|Cashew
Which metal is liquid at room temperature?|Mercury|Lead|Tin|Zinc
Roughly how long does sunlight take to reach Earth?|8 minutes|8 seconds|1 hour|1 day
From which country did the United States buy Alaska?|Russia|Canada|Great Britain|Denmark|The price in 1867 was $7.2 million.
`);
add('classics','easy',`
In Moana, what is the name of the demigod?|Maui|Tui|Heihei|Kai
In Aladdin, who lives in the lamp?|The Genie|Jafar|Abu|The Sultan
In Beauty and the Beast, what is Lumière?|A candelabra|A clock|A teapot|A feather duster
In The Little Mermaid, what does Ariel trade to become human?|Her voice|Her hair|Her crown|Her name
In Cars, what is the name of the red race car?|Lightning McQueen|Mater|Doc Hudson|Chick Hicks
In The Incredibles, what is the baby's name?|Jack-Jack|Dash|Buddy|Junior
In Karate Kid, what chore teaches Daniel to block?|Waxing cars|Raking leaves|Washing dishes|Chopping wood
What is Forrest Gump's best friend in the Army called?|Bubba|Lieutenant Dan|Tex|Buddy
In Despicable Me, what are Gru's little yellow helpers called?|Minions|Oompa-Loompas|Goombas|Munchkins
In Inside Out, which emotion is blue?|Sadness|Joy|Anger|Disgust
In The Jungle Book, what kind of animal is Baloo?|A bear|A panther|A tiger|An ape
What do the Ghostbusters slide down at their headquarters?|A fire pole|A water slide|A rope|A banister
Which superhero comes from Wakanda?|Black Panther|Thor|Ant-Man|Hawkeye
In Tangled, which princess has the very long hair?|Rapunzel|Merida|Ariel|Aurora
In Rocky, what sport does Rocky compete in?|Boxing|Wrestling|Football|Karate
In Peter Pan, what does Captain Hook fear most?|A crocodile|A shark|A whale|A lion
In Zootopia, what kind of animal is Judy Hopps?|A rabbit|A fox|A mouse|A sheep
What color lightsaber does Darth Vader use?|Red|Blue|Green|Purple
In Night at the Museum, what happens to the exhibits after dark?|They come to life|They disappear|They shrink|They melt
Which movie follows a talking bear from Peru who loves marmalade?|Paddington|Brother Bear|Yogi Bear|Ted
`);
add('classics','medium',`
In Top Gun, what is Tom Cruise's character's call sign?|Maverick|Goose|Iceman|Viper
In The Goonies, whose treasure are the kids looking for?|One-Eyed Willy's|Blackbeard's|Captain Hook's|Long John Silver's
In Ferris Bueller's Day Off, what kind of car do they borrow from Cameron's dad?|A Ferrari|A Porsche|A Corvette|A Lamborghini
In The Sandlot, whose autograph is on the ball they lose?|Babe Ruth|Lou Gehrig|Mickey Mantle|Ty Cobb
Which movie has the line "You can't handle the truth!"?|A Few Good Men|The Firm|Jerry Maguire|Top Gun
Which movie has the line "I see dead people"?|The Sixth Sense|The Others|Poltergeist|Ghost
Which movie has the line "Show me the money!"?|Jerry Maguire|Wall Street|Moneyball|Casino
In Cast Away, what is Wilson?|A volleyball|A soccer ball|A coconut|A basketball
In Gladiator, who plays Maximus?|Russell Crowe|Mel Gibson|Gerard Butler|Brad Pitt
In Grease, what is the name of the girls' group?|The Pink Ladies|The T-Birds|The Heathers|The Plastics
In Ratatouille, what is the name of the rat?|Remy|Linguini|Gusteau|Skinner
In Groundhog Day, which town is Phil stuck in?|Punxsutawney|Pittsburgh|Woodstock|Scranton
In Big, what does Josh play with his feet at the toy store?|A giant floor piano|A drum set|A soccer game|A dance machine
In Mrs. Doubtfire, who plays the title role?|Robin Williams|Dustin Hoffman|Eddie Murphy|Steve Martin
In The Hunger Games, which district is Katniss from?|District 12|District 1|District 11|District 13
In Pirates of the Caribbean, what is the name of Jack Sparrow's ship?|The Black Pearl|The Flying Dutchman|Queen Anne's Revenge|The Jolly Roger
In Braveheart, who does Mel Gibson play?|William Wallace|Robert the Bruce|Rob Roy|King Edward
In Apollo 13, what does Jim Lovell report to Houston?|A problem|A fire|A landing|An alien
In Napoleon Dynamite, who is Napoleon helping run for class president?|Pedro|Kip|Uncle Rico|Rex
In Remember the Titans, what sport does the team play?|Football|Basketball|Baseball|Soccer
`);
add('classics','hard',`
In Office Space, what color is the stapler Milton wants back?|Red|Black|Blue|Gray
What is the name of the ship in Alien (1979)?|The Nostromo|The Sulaco|The Discovery|The Event Horizon
In Field of Dreams, what does the voice say to Ray?|If you build it, he will come|If you build it, they will come|If you build it, you will win|Build it before he comes
In The Usual Suspects, what name does everyone fear?|Keyser Söze|Verbal Kint|Dean Keaton|Kobayashi
In Fargo, who plays police chief Marge Gunderson?|Frances McDormand|Holly Hunter|Jodie Foster|Laura Dern
Who directed Goodfellas?|Martin Scorsese|Francis Ford Coppola|Brian De Palma|Sergio Leone
In Good Will Hunting, which university does Will work at as a janitor?|MIT|Harvard|Boston College|Yale
In Saving Private Ryan, who plays Private Ryan?|Matt Damon|Tom Hanks|Vin Diesel|Edward Burns
In The Truman Show, what is the name of the town Truman lives in?|Seahaven|Pleasantville|Hill Valley|Amity
In The Breakfast Club, what day is detention?|Saturday|Sunday|Friday|Monday
In Tombstone, who plays Doc Holliday?|Val Kilmer|Kurt Russell|Sam Elliott|Bill Paxton
In Unforgiven, who plays William Munny?|Clint Eastwood|Gene Hackman|Morgan Freeman|Richard Harris
In The Sound of Music, which actress plays Maria?|Julie Andrews|Audrey Hepburn|Debbie Reynolds|Doris Day
`);
add('classics','expert',`
Which movie won Best Picture for 1994, beating Pulp Fiction and The Shawshank Redemption?|Forrest Gump|Quiz Show|Braveheart|Schindler's List
Who composed the score for The Good, the Bad and the Ugly?|Ennio Morricone|John Barry|Elmer Bernstein|Nino Rota
Which film did Alfred Hitchcock release in 1958, starring James Stewart and Kim Novak?|Vertigo|Rear Window|North by Northwest|Psycho
Who played the Wicked Witch of the West in The Wizard of Oz (1939)?|Margaret Hamilton|Billie Burke|Agnes Moorehead|Bette Davis
What was Disney's first full-length animated feature?|Snow White and the Seven Dwarfs|Pinocchio|Fantasia|Cinderella|It came out in 1937.
Which actor turned down his Best Actor Oscar for The Godfather?|Marlon Brando|Al Pacino|George C. Scott|James Caan
Who directed Lawrence of Arabia?|David Lean|John Huston|John Ford|William Wyler
Which film did Steven Spielberg win his first Best Director Oscar for?|Schindler's List|Saving Private Ryan|E.T. the Extra-Terrestrial|Jaws
What was the first X-rated movie to win Best Picture?|Midnight Cowboy|A Clockwork Orange|Last Tango in Paris|Easy Rider
Which movie features the line "Well, nobody's perfect" as its last line?|Some Like It Hot|The Apartment|Sabrina|The Graduate
Who directed Metropolis (1927)?|Fritz Lang|F.W. Murnau|Sergei Eisenstein|Charlie Chaplin
`);
add('christmas','easy',`
In Frosty the Snowman, what brings Frosty to life?|A magic hat|A magic scarf|A carrot nose|A wish
In Rudolph the Red-Nosed Reindeer, what does Hermey the elf want to be?|A dentist|A doctor|A baker|A toymaker
In A Charlie Brown Christmas, what kind of tree does Charlie Brown pick?|A tiny, scrawny one|A giant one|A pink aluminum one|A palm tree
In The Grinch, where do the Whos live?|Whoville|Whotown|Mount Crumpit|Whoburg
In The Polar Express, what do the waiters serve on the train?|Hot chocolate|Eggnog|Milk|Apple cider
In Home Alone, what is Kevin's bully older brother's name?|Buzz|Fuller|Jeff|Frank
In Home Alone 2, which city does Kevin end up in?|New York|Chicago|Miami|Boston
In How the Grinch Stole Christmas, what is the name of the little Who girl who meets the Grinch?|Cindy Lou|Martha May|Betty Lou|Mary Sue
What does the Grinch use to pull his sleigh?|His dog|A reindeer|A horse|A tractor
`);
add('christmas','medium',`
In Elf, what does Buddy pour on his spaghetti?|Maple syrup|Ketchup|Hot sauce|Milk
In Home Alone 2, what is the name of the hotel where Kevin stays?|The Plaza|The Ritz|The Waldorf|The Drake
In Home Alone 2, what do Harry and Marv start calling themselves?|The Sticky Bandits|The Dry Bandits|The Slick Bandits|The New York Bandits
Who plays Kevin in Home Alone?|Macaulay Culkin|Elijah Wood|Haley Joel Osment|Fred Savage
In How the Grinch Stole Christmas, how many sizes does the Grinch's heart grow?|Three|Two|Ten|Five
In Rudolph the Red-Nosed Reindeer, what is the name of the prospector?|Yukon Cornelius|Klondike Pete|Burl Ives|Sam the Snowman
In A Charlie Brown Christmas, who tells Charlie Brown the true meaning of Christmas?|Linus|Lucy|Schroeder|Snoopy
In The Muppet Christmas Carol, who plays Scrooge?|Michael Caine|Patrick Stewart|Tim Curry|Albert Finney
In The Holiday, which two women swap homes?|Amanda and Iris|Emma and Kate|Julia and Rose|Grace and Olivia
In Fred Claus, who plays Santa's brother?|Vince Vaughn|Paul Giamatti|Owen Wilson|Will Ferrell
In The Nightmare Before Christmas, what is the name of Jack's ghost dog?|Zero|Sparky|Boo|Bones
In The Santa Clause, what happens to Scott whenever he shaves?|The beard grows right back|He shrinks|His hair turns green|He floats
`);
add('christmas','hard',`
In Home Alone, which state is the McCallisters' house in?|Illinois|New York|Ohio|Michigan
In A Christmas Story, what is the name of the bully with yellow eyes?|Scut Farkus|Grover Dill|Randy Parker|Buzz McCallister
In A Christmas Story, which dogs eat the family's turkey?|The Bumpuses' dogs|The Parkers' dogs|The Farkuses' dogs|The mayor's dogs
In It's a Wonderful Life, what does Zuzu give her father that ends up in his pocket?|Flower petals|A bell|A coin|A drawing
In It's a Wonderful Life, who plays Mary Bailey?|Donna Reed|Jean Arthur|Maureen O'Hara|Judy Garland
Who voiced the Grinch and narrated the 1966 TV special?|Boris Karloff|Burl Ives|Vincent Price|Thurl Ravenscroft|Thurl Ravenscroft sang the famous song.
Who directed Elf?|Jon Favreau|Chris Columbus|Ron Howard|Rob Reiner
Who directed Home Alone?|Chris Columbus|John Hughes|Joe Dante|Richard Donner|John Hughes wrote it.
In the 1947 Miracle on 34th Street, who plays little Susan?|Natalie Wood|Shirley Temple|Margaret O'Brien|Elizabeth Taylor
In Klaus (2019), what job is Jesper sent to the frozen town to do?|Run the post office|Teach school|Build toys|Catch fish
`);
add('diehard','easy',`
What does McClane crawl through to hide in the building?|Air ducts|Sewer pipes|Laundry chutes|A subway tunnel
What does McClane use to talk with Al Powell?|A radio|A cell phone|A payphone|A computer
Where does John McClane fly in from?|New York|Chicago|Miami|Boston
How does Hans Gruber die?|He falls from the building|He's shot by Karl|He drowns|His truck explodes
What does McClane step on that cuts up his feet?|Broken glass|Nails|Thumbtacks|Barbed wire
What is going on at Nakatomi Plaza when Hans arrives?|A Christmas party|A wedding|A board meeting|A fire drill
`);
add('diehard','medium',`
What is the first name of Nakatomi executive Mr. Takagi?|Joseph|Kenji|Harold|Robert
Who plays Holly in Die Hard?|Bonnie Bedelia|Linda Hamilton|Rene Russo|Kim Basinger
What does McClane send down the elevator with a message on it?|A dead terrorist|A teddy bear|A briefcase|A fire extinguisher
What does McClane drop onto Al Powell's police car?|A body|A chair|A computer|A Christmas tree
What does Holly do to the TV reporter at the end?|Punches him|Hugs him|Trips him|Sues him
What movie cowboy does McClane say he was partial to?|Roy Rogers|John Wayne|Gene Autry|Gary Cooper
Which song plays over the end credits of Die Hard?|Let It Snow|White Christmas|Silent Night|Jingle Bells
`);
add('diehard','hard',`
Who plays Argyle, the limo driver?|De'voreaux White|Clarence Gilyard Jr.|Damon Wayans|Larry Fishburne
Who plays Theo, the computer expert?|Clarence Gilyard Jr.|De'voreaux White|Joe Morton|Ernie Hudson
What is the name of the pushy TV reporter?|Richard Thornburg|Harvey Johnson|Dwayne Robinson|Harry Ellis
Which real building played Nakatomi Plaza?|Fox Plaza|Century Tower|Bank of America Plaza|The Capitol Records building
What was Alan Rickman's first feature film?|Die Hard|Robin Hood: Prince of Thieves|Sense and Sensibility|Quigley Down Under
Which TV show was Bruce Willis starring in when he made Die Hard?|Moonlighting|Miami Vice|Hill Street Blues|Magnum, P.I.
What symphony's Ode to Joy theme plays when the vault opens?|Beethoven's Ninth|Mozart's Fortieth|Beethoven's Fifth|Dvořák's Ninth
`);
add('griswold','easy',`
What is Clark's wife's name?|Ellen|Audrey|Catherine|Bethany
What are the names of Clark's kids?|Rusty and Audrey|Randy and Ellen|Rocky and Ruby|Todd and Margo
Where does the family get their Christmas tree?|They dig one up in the country|A store parking lot|The neighbor's yard|The mall
What happens when Clark cuts into the turkey?|It's completely dried out|It's raw|It runs away|It catches fire
What flies down the hill at top speed?|Clark on his sled|The RV|The family car|The turkey
Who comes to stay at the house for Christmas?|Both sets of grandparents|The neighbors|Clark's coworkers|A soccer team
What does Clark do when the house lights finally come on?|Celebrates in the yard|Falls asleep|Calls the news|Turns them off
`);
add('griswold','medium',`
What does Cousin Eddie wear outside while he empties the RV?|A bathrobe and a hat with ear flaps|A tuxedo|A snowsuit|A Santa suit
What does Clark fantasize about at the kitchen window?|His new swimming pool|A vacation in Paris|A new car|A quiet Christmas
What flies through Todd and Margo's window?|A piece of ice|A snowball|A baseball|A squirrel
What happens to Aunt Bethany's cat?|It's electrocuted by the lights|It runs away|It's adopted by the neighbors|It wins a prize
Who bursts through the windows near the end of the movie?|A SWAT team|Carolers|The fire department|The neighbors
What does Aunt Bethany start singing at the end of the movie?|The Star-Spangled Banner|Silent Night|Jingle Bells|Happy Birthday
`);
add('griswold','hard',`
Who plays Clark's snooty neighbor Margo?|Julia Louis-Dreyfus|Courteney Cox|Lisa Kudrow|Kirstie Alley
Who plays Clark's boss, Frank Shirley?|Brian Doyle-Murray|Bill Murray|Eddie Bracken|Dabney Coleman
Who plays Uncle Lewis?|William Hickey|E.G. Marshall|John Randolph|Don Ameche
Who plays Aunt Bethany?|Mae Questel|Doris Roberts|Diane Ladd|Betty White|She was also the voice of Betty Boop.
Who plays Clark's father, Clark Sr.?|John Randolph|E.G. Marshall|William Hickey|Jack Lemmon
What is Cousin Eddie's wife's name?|Catherine|Vicki|Bethany|Nora
`);
globalThis.TRIVIA_PACKS=PACKS;
})();
