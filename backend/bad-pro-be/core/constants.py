class BaseConstant:
    @classmethod
    def list(cls):
        return [
            value
            for attr, value in cls.__dict__.items()
            if not callable(value)
            and not attr.startswith("__")
            and isinstance(value, str)
        ]

    @classmethod
    def dict(cls):
        data = {}
        for attr, value in cls.__dict__.items():
            if (
                not callable(value)
                and not attr.startswith("__")
                and isinstance(value, str)
            ):
                if getattr(cls, "MAP", None):
                    data[value] = cls.MAP[value]
                else:
                    data[value] = value

        return data

    @classmethod
    def dict_of_all_constants_in_list(cls):
        sub_classes = cls.__subclasses__()

        data = {}
        for sub in sub_classes:
            data[sub.__name__] = sub.list()

        return data

    @classmethod
    def dict_of_all_constants_in_dict(cls):
        sub_classes = cls.__subclasses__()

        data = {}
        for sub in sub_classes:
            data[sub.__name__] = sub.dict()

        return data
