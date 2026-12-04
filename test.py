from tools.tavily_tool import tavily_search
from tools.flight_tool import search_flights

# res= tavily_search("Python programming language")
# print(res)

res= search_flights("Find flights from ATQ to BLR")
print(res)