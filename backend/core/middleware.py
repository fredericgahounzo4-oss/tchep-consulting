from django.http import HttpResponseBadRequest


class RejectNullBytesMiddleware:
    """
    Refuse (400) les adresses contenant un octet nul (%00).
    PostgreSQL ne sait pas stocker ni comparer ce caractère : sans ce filtre, une simple requête
    de robot (/api/formations/?q=%00) provoquerait une erreur 500.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        if "\x00" in request.path or "%00" in request.META.get("QUERY_STRING", "").lower():
            return HttpResponseBadRequest("Requête invalide.")
        return self.get_response(request)
